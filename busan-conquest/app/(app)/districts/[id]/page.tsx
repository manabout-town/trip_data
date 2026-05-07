// 구·군 상세 화면 — v2 District Modal을 풀스크린 화면으로 승격
import Link from "next/link";
import { notFound } from "next/navigation";
import { ScreenHeader, StatChip } from "@/components/screen-header";
import { SpotCard } from "@/components/spot-card";
import { ChevLeft } from "@/components/icons";
import { createClient } from "@/lib/supabase/server";
import { getMyCapturedSpotIds } from "@/lib/queries";
import type {
  DistrictRow,
  SpotWithDistrict,
  DistrictProgress,
} from "@/lib/db-types";

export const dynamic = "force-dynamic";

export default async function DistrictDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const districtId = parseInt(params.id, 10);
  if (Number.isNaN(districtId)) notFound();

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) notFound();

  const [districtRes, spotsRes, progressRes, captured] = await Promise.all([
    supabase.from("districts").select("*").eq("id", districtId).maybeSingle(),
    supabase
      .from("spot_with_district_v")
      .select("*")
      .eq("district_id", districtId)
      .order("review_count", { ascending: false }),
    supabase
      .from("district_progress_v")
      .select("*")
      .eq("user_id", user.id)
      .eq("district_id", districtId)
      .maybeSingle(),
    getMyCapturedSpotIds(),
  ]);

  const district = districtRes.data as DistrictRow | null;
  const spots = (spotsRes.data as SpotWithDistrict[] | null) ?? [];
  const progress = progressRes.data as DistrictProgress | null;
  if (!district) notFound();

  const isCaptured = progress?.is_captured ?? false;
  const visited = progress?.visited_count ?? 0;
  const total = district.total_spots;
  const pct = total === 0 ? 0 : Math.round((visited / total) * 100);

  return (
    <div className="animate-fadeUp">
      <ScreenHeader
        eyebrow={district.name_en}
        title={district.name_ko}
        right={
          <span
            className="rounded-full border px-3 py-1 text-[12px] font-bold"
            style={{
              background: isCaptured ? district.color_hex + "15" : "#EEF2F9",
              borderColor: isCaptured ? district.color_hex : "#C8D8EE",
              color: isCaptured ? district.color_hex : "#7E8EA8",
            }}
          >
            {isCaptured ? "✓ 정복 완료" : "미정복"}
          </span>
        }
      >
        <Link
          href="/map"
          className="-ml-1 mb-2.5 inline-flex items-center gap-1 text-[12px] font-semibold text-ink-dim"
        >
          <ChevLeft />
          지도로
        </Link>

        <div className="flex gap-2">
          <StatChip label="완료 스팟" value={visited} colorClass="text-v2-blue" />
          <StatChip label="전체 스팟" value={total} colorClass="text-ink" />
          <StatChip label="달성률" value={`${pct}%`} colorClass="text-v2-green" />
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11px] text-ink-dim">정복 진행도</span>
            <span className="text-[11px] font-bold text-v2-blue">{pct}%</span>
          </div>
          <div className="h-[7px] overflow-hidden rounded-full bg-bg-light">
            <div
              className="h-full rounded-full"
              style={{
                width: `${pct}%`,
                background: `linear-gradient(90deg, ${district.color_hex}, ${district.color_hex}cc)`,
                boxShadow: "0 0 8px rgba(52,120,246,0.18)",
              }}
            />
          </div>
        </div>
      </ScreenHeader>

      <div className="px-3 py-4">
        <div className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.15em] text-ink-dim">
          이 구역 스팟 ({spots.length})
        </div>
        {spots.map((s) => (
          <SpotCard
            key={s.id}
            id={s.id}
            name={s.name_ko}
            district={s.district_name}
            rating={s.rating}
            category={s.category}
            captured={captured.has(s.id)}
          />
        ))}
      </div>
    </div>
  );
}
