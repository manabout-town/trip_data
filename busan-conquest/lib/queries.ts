// 공통 데이터 쿼리 (Server Component 전용)
import "server-only";
import { createClient } from "@/lib/supabase/server";
import type {
  SpotWithDistrict,
  DistrictProgress,
  UserProgress,
  CheckInRow,
} from "@/lib/db-types";

const TIER_ICON_FALLBACK = "🗺";

export async function getCurrentUserProgress(): Promise<UserProgress | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("user_progress_v")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  const row = data as UserProgress | null;
  if (!row) return null;
  return { ...row, tier_icon: row.tier_icon ?? TIER_ICON_FALLBACK };
}

export async function getDistrictsWithProgress(): Promise<DistrictProgress[]> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("district_progress_v")
    .select("*")
    .eq("user_id", user.id)
    .order("district_id");

  return (data as DistrictProgress[] | null) ?? [];
}

export async function getPopularSpots(limit = 5): Promise<SpotWithDistrict[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from("spot_with_district_v")
    .select("*")
    .order("review_count", { ascending: false })
    .limit(limit);
  return (data as SpotWithDistrict[] | null) ?? [];
}

export async function getMyCapturedSpotIds(): Promise<Set<number>> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Set<number>();

  const { data } = await supabase
    .from("check_ins")
    .select("spot_id")
    .eq("user_id", user.id);

  const rows = (data as Pick<CheckInRow, "spot_id">[] | null) ?? [];
  return new Set(rows.map((r) => r.spot_id));
}
