// 스팟 상세 화면 — 사진/평점/태그/체크인/위시리스트
import Link from "next/link";
import { notFound } from "next/navigation";
import { Stars, ChevLeft } from "@/components/icons";
import { createClient } from "@/lib/supabase/server";
import type { SpotWithDistrict, WishlistRow, CheckInRow, TripPlanRow } from "@/lib/db-types";
import { SpotActions } from "./spot-actions";
import { AddToTrip } from "./add-to-trip";

export const dynamic = "force-dynamic";

const CATEGORY_LABEL: Record<string, string> = {
  history: "역사",
  nature: "자연",
  food: "음식",
  culture: "문화",
  view: "전망",
  shopping: "쇼핑",
};

const CATEGORY_EMOJI: Record<string, string> = {
  history: "🏯",
  nature: "🌊",
  food: "🍜",
  culture: "🎨",
  view: "🌃",
  shopping: "🛍",
};

export default async function SpotDetailPage({ params }: { params: { id: string } }) {
  const spotId = parseInt(params.id, 10);
  if (Number.isNaN(spotId)) notFound();

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) notFound();

  const { data: spotData } = await supabase
    .from("spot_with_district_v")
    .select("*")
    .eq("id", spotId)
    .maybeSingle();
  const spot = spotData as SpotWithDistrict | null;
  if (!spot) notFound();

  const [wlRes, ciRes, tripsRes] = await Promise.all([
    supabase
      .from("wishlists")
      .select("id")
      .eq("user_id", user.id)
      .eq("spot_id", spotId)
      .maybeSingle(),
    supabase
      .from("check_ins")
      .select("checked_at")
      .eq("user_id", user.id)
      .eq("spot_id", spotId)
      .order("checked_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("trip_plans")
      .select("id, title")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);
  const wished = wlRes.data as Pick<WishlistRow, "id"> | null;
  const lastCheckIn = ciRes.data as Pick<CheckInRow, "checked_at"> | null;
  const myTrips = (tripsRes.data as Pick<TripPlanRow, "id" | "title">[] | null) ?? [];

  const isWished = !!wished;
  const isCaptured = !!lastCheckIn;
  const cooldownUntil = lastCheckIn
    ? new Date(new Date(lastCheckIn.checked_at).getTime() + 24 * 60 * 60 * 1000)
    : null;
  const isOnCooldown = !!(cooldownUntil && cooldownUntil > new Date());

  return (
    <div className="animate-fadeUp">
      {/* Hero photo placeholder */}
      <div
        className="relative flex h-[260px] items-center justify-center text-[80px]"
        style={{
          background: `linear-gradient(135deg, ${spot.district_color}22, ${spot.district_color}55)`,
        }}
      >
        <span aria-hidden>{CATEGORY_EMOJI[spot.category]}</span>
        <Link
          href="/map"
          aria-label="뒤로"
          className="tap absolute left-4 top-12 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-card backdrop-blur"
        >
          <ChevLeft />
        </Link>
      </div>

      <div className="px-5 py-5">
        <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold text-ink-dim">
          <span
            className="rounded-full px-2 py-0.5"
            style={{ background: spot.district_color + "15", color: spot.district_color }}
          >
            📍 {spot.district_name}
          </span>
          <span
            className="rounded-full bg-bg px-2 py-0.5"
          >
            {CATEGORY_LABEL[spot.category]}
          </span>
        </div>
        <h1 className="text-[24px] font-extrabold leading-tight text-ink">{spot.name_ko}</h1>
        {spot.name_en && (
          <div className="mt-0.5 text-[13px] text-ink-dim">{spot.name_en}</div>
        )}

        <div className="mt-3 flex items-center gap-2">
          <Stars rating={spot.rating} size={15} />
          <span className="text-[14px] font-bold text-ink">{spot.rating.toFixed(1)}</span>
          <span className="text-[12px] text-ink-dim">
            리뷰 {spot.review_count.toLocaleString()}건
          </span>
        </div>

        {spot.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {spot.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-line bg-white px-2.5 py-1 text-[11px] text-ink-mid"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* 액션 영역 — 클라이언트 컴포넌트 */}
        <SpotActions
          spotId={spot.id}
          spotName={spot.name_ko}
          isWished={isWished}
          isCaptured={isCaptured}
          isOnCooldown={isOnCooldown}
          cooldownUntil={cooldownUntil?.toISOString() ?? null}
        />
        <AddToTrip spotId={spot.id} trips={myTrips} />

        {spot.description && (
          <section className="mt-6">
            <h2 className="mb-2 text-[13px] font-bold uppercase tracking-[0.15em] text-ink-dim">
              스팟 소개
            </h2>
            <p className="text-[14px] leading-7 text-ink-mid">{spot.description}</p>
          </section>
        )}

        <section className="mt-6 rounded-card border border-line bg-white p-4 shadow-card">
          <div className="mb-2 text-[12px] font-bold uppercase tracking-[0.15em] text-ink-dim">
            위치 정보
          </div>
          <div className="flex items-center justify-between text-[13px] text-ink-mid">
            <span>위도</span>
            <span className="font-mono">{spot.lat.toFixed(6)}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[13px] text-ink-mid">
            <span>경도</span>
            <span className="font-mono">{spot.lng.toFixed(6)}</span>
          </div>
          <div className="mt-3 text-[11px] text-ink-dim">
            Phase 4에서 카카오맵·GPS 거리 검증 추가 예정
          </div>
        </section>
      </div>
    </div>
  );
}
