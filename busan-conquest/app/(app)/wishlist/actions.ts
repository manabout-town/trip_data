"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { haversineDistanceM, CHECKIN_RADIUS_M, MAX_GPS_ACCURACY_M } from "@/lib/geo";
import { verifyQrToken } from "@/lib/qr";
import type {
  WishlistInsert,
  CheckInInsert,
  WishlistRow,
  SpotRow,
  UserRow,
  DistrictProgress,
} from "@/lib/db-types";

type ToggleResult = { ok: boolean; wished?: boolean; error?: string };

export type CheckInResult = {
  ok: boolean;
  error?: string;
  // 체크인 후 변화 — UI 토스트용
  oldTierId?: number;
  newTierId?: number;
  oldTierName?: string;
  newTierName?: string;
  totalSpots?: number;
  // 80% 정복 룰 도달 알림
  capturedDistrictName?: string | null;
  // GPS 검증 정보
  distanceM?: number;
};

// ─────────────────────────────────────────────
// 위시리스트 토글
// ─────────────────────────────────────────────
export async function toggleWishlist(spotId: number): Promise<ToggleResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };

  const { data } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .eq("spot_id", spotId)
    .maybeSingle();
  const existing = data as Pick<WishlistRow, "id"> | null;

  if (existing) {
    const { error } = await supabase.from("wishlists").delete().eq("id", existing.id);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/wishlist");
    revalidatePath(`/spots/${spotId}`);
    return { ok: true, wished: false };
  } else {
    const payload: WishlistInsert = { user_id: user.id, spot_id: spotId };
    const { error } = await supabase.from("wishlists").insert(payload as never);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/wishlist");
    revalidatePath(`/spots/${spotId}`);
    return { ok: true, wished: true };
  }
}

// ─────────────────────────────────────────────
// 내부: 체크인 공통 — 트리거가 자동으로 처리하는
// total_spots/tier_id 갱신 결과를 비교해 토스트 정보를 만든다
// ─────────────────────────────────────────────
async function performCheckIn(
  spotId: number,
  insert: CheckInInsert,
): Promise<CheckInResult> {
  const supabase = createClient();
  const userId = insert.user_id;

  // 변경 전 사용자 상태 조회
  const beforeRes = await supabase
    .from("users")
    .select("tier_id, total_spots")
    .eq("id", userId)
    .maybeSingle();
  const before = beforeRes.data as Pick<UserRow, "tier_id" | "total_spots"> | null;

  // INSERT — enforce_check_in_cooldown 트리거가 24h 차단
  const { error } = await supabase.from("check_ins").insert(insert as never);
  if (error) {
    if (error.message.includes("24시간")) {
      return { ok: false, error: "이 스팟은 24시간 내에 이미 체크인했습니다." };
    }
    return { ok: false, error: error.message };
  }

  // 변경 후 사용자 상태 + 변경된 구역 정복 여부 조회
  const [afterRes, dpRes, spotRes] = await Promise.all([
    supabase
      .from("users")
      .select("tier_id, total_spots, nickname")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("district_progress_v")
      .select("*")
      .eq("user_id", userId),
    supabase.from("spots").select("district_id").eq("id", spotId).maybeSingle(),
  ]);
  const after = afterRes.data as
    | Pick<UserRow, "tier_id" | "total_spots" | "nickname">
    | null;
  const districtProgress = (dpRes.data as DistrictProgress[] | null) ?? [];
  const spot = spotRes.data as Pick<SpotRow, "district_id"> | null;

  // 티어가 올라갔는지
  let oldTierName: string | undefined;
  let newTierName: string | undefined;
  if (before && after && before.tier_id !== after.tier_id) {
    const tierRes = await supabase
      .from("tiers")
      .select("id, name_ko")
      .in("id", [before.tier_id, after.tier_id]);
    const tiers = (tierRes.data as { id: number; name_ko: string }[] | null) ?? [];
    oldTierName = tiers.find((t) => t.id === before.tier_id)?.name_ko;
    newTierName = tiers.find((t) => t.id === after.tier_id)?.name_ko;
  }

  // 80% 정복 룰 — 이번 체크인으로 해당 구역이 막 정복됐는지
  let capturedDistrictName: string | null = null;
  if (spot) {
    const dp = districtProgress.find((d) => d.district_id === spot.district_id);
    // 직전엔 미정복이었는데(visited_count - 1 < threshold) 이번에 정복된 경우
    if (dp && dp.is_captured) {
      const threshold = Math.ceil(dp.total_spots * 0.8);
      const prevVisited = Math.max(0, dp.visited_count - 1);
      if (prevVisited < threshold && dp.visited_count >= threshold) {
        capturedDistrictName = dp.district_name;
      }
    }
  }

  revalidatePath(`/spots/${spotId}`);
  revalidatePath("/map");
  revalidatePath("/tier");
  if (spot) revalidatePath(`/districts/${spot.district_id}`);

  return {
    ok: true,
    oldTierId: before?.tier_id,
    newTierId: after?.tier_id,
    oldTierName,
    newTierName,
    totalSpots: after?.total_spots,
    capturedDistrictName,
    distanceM: insert.distance_m ?? undefined,
  };
}

// ─────────────────────────────────────────────
// GPS 체크인
// ─────────────────────────────────────────────
export async function checkInWithGPS(
  spotId: number,
  userLat: number,
  userLng: number,
  accuracyM: number | null,
): Promise<CheckInResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };

  // 정확도 검증
  if (accuracyM !== null && accuracyM > MAX_GPS_ACCURACY_M) {
    return {
      ok: false,
      error: `GPS 정확도가 낮습니다(±${Math.round(accuracyM)}m). 야외에서 다시 시도해 주세요.`,
    };
  }

  // 스팟 좌표 조회
  const { data: spotData } = await supabase
    .from("spots")
    .select("lat, lng")
    .eq("id", spotId)
    .maybeSingle();
  const spot = spotData as Pick<SpotRow, "lat" | "lng"> | null;
  if (!spot) return { ok: false, error: "스팟을 찾을 수 없습니다." };

  // 거리 검증
  const distanceM = Math.round(
    haversineDistanceM(
      { lat: userLat, lng: userLng },
      { lat: spot.lat, lng: spot.lng },
    ),
  );
  if (distanceM > CHECKIN_RADIUS_M) {
    return {
      ok: false,
      error: `스팟에서 ${distanceM}m 떨어져 있습니다. ${CHECKIN_RADIUS_M}m 이내로 이동해 주세요.`,
      distanceM,
    };
  }

  return performCheckIn(spotId, {
    user_id: user.id,
    spot_id: spotId,
    method: "gps",
    user_lat: userLat,
    user_lng: userLng,
    distance_m: distanceM,
  });
}

// ─────────────────────────────────────────────
// QR 체크인
// ─────────────────────────────────────────────
export async function checkInWithQR(token: string): Promise<CheckInResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = verifyQrToken(token);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  return performCheckIn(parsed.spotId, {
    user_id: user.id,
    spot_id: parsed.spotId,
    method: "qr",
  });
}

// ─────────────────────────────────────────────
// 수동 체크인 (Phase 1 호환 — 데모/관리자용)
// ─────────────────────────────────────────────
export async function checkInSpot(spotId: number): Promise<CheckInResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };

  return performCheckIn(spotId, {
    user_id: user.id,
    spot_id: spotId,
    method: "manual",
  });
}
