// 여행 플랜 상세 + 코스 스팟 목록 + 정복 진행률
import Link from "next/link";
import { notFound } from "next/navigation";
import { ScreenHeader, StatChip } from "@/components/screen-header";
import { SpotCard } from "@/components/spot-card";
import { ChevLeft } from "@/components/icons";
import { createClient } from "@/lib/supabase/server";
import type {
  TripPlanRow,
  TripPlanSpotRow,
  TripPlanProgress,
  SpotWithDistrict,
} from "@/lib/db-types";
import { getMyCapturedSpotIds } from "@/lib/queries";
import { DeleteTripButton } from "./delete-trip-button";

export const dynamic = "force-dynamic";

export default async function TripDetailPage({ params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  if (Number.isNaN(id)) notFound();

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) notFound();

  const [planRes, progRes, spotsRes, captured] = await Promise.all([
    supabase.from("trip_plans").select("*").eq("id", id).maybeSingle(),
    supabase.from("trip_plan_progress_v").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("trip_plan_spots")
      .select("spot_id, position")
      .eq("trip_plan_id", id)
      .order("position"),
    getMyCapturedSpotIds(),
  ]);
  const plan = planRes.data as TripPlanRow | null;
  const progress = progRes.data as TripPlanProgress | null;
  const planSpots = (spotsRes.data as Pick<TripPlanSpotRow, "spot_id" | "position">[] | null) ?? [];
  if (!plan || !progress) notFound();

  const spotIds = planSpots.map((p) => p.spot_id);
  const spotsByIdRes = spotIds.length
    ? await supabase.from("spot_with_district_v").select("*").in("id", spotIds)
    : { data: [] };
  const spotsById = new Map(
    ((spotsByIdRes.data as SpotWithDistrict[] | null) ?? []).map((s) => [s.id, s]),
  );
  const orderedSpots = planSpots
    .map((p) => spotsById.get(p.spot_id))
    .filter((s): s is SpotWithDistrict => !!s);

  const isMine = plan.user_id === user.id;

  return (
    <div className="animate-fadeUp">
      <ScreenHeader
        eyebrow={
          plan.starts_on
            ? `${plan.starts_on.slice(5)}${plan.ends_on ? ` ~ ${plan.ends_on.slice(5)}` : ""}`
            : "여행 플랜"
        }
        title={plan.title}
        right={isMine ? <DeleteTripButton id={plan.id} /> : undefined}
      >
        <Link
          href="/trips"
          className="-ml-1 mb-2 inline-flex items-center gap-1 text-[12px] font-semibold text-ink-dim"
        >
          <ChevLeft />
          전체 플랜으로
        </Link>
        {plan.description && (
          <p className="mb-3 text-[13px] leading-6 text-ink-mid">{plan.description}</p>
        )}
        <div className="flex gap-2">
          <StatChip label="코스 스팟" value={progress.spot_count} colorClass="text-ink" />
          <StatChip label="정복 완료" value={progress.visited_count} colorClass="text-v2-blue" />
          <StatChip
            label="달성률"
            value={`${progress.progress_pct}%`}
            colorClass="text-v2-green"
          />
        </div>
        <div className="mt-3 h-[6px] overflow-hidden rounded-full bg-bg-light">
          <div
            className="h-full rounded-full"
            style={{
              width: `${Math.min(100, Number(progress.progress_pct))}%`,
              background: plan.cover_color,
            }}
          />
        </div>
      </ScreenHeader>

      <div className="px-3 py-4">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="text-[12px] font-bold uppercase tracking-[0.15em] text-ink-dim">
            코스 ({orderedSpots.length})
          </div>
          <Link href="/map" className="text-[12px] font-semibold text-v2-blue">
            지도에서 스팟 추가하기
          </Link>
        </div>

        {orderedSpots.length === 0 ? (
          <div className="rounded-card border border-dashed border-line bg-white py-10 text-center text-[13px] text-ink-dim">
            아직 코스에 스팟이 없습니다.
            <div className="mt-1 text-[12px]">스팟 상세 화면에서 “플랜에 추가” 버튼을 눌러 보세요.</div>
          </div>
        ) : (
          <ol className="space-y-1.5">
            {orderedSpots.map((s, i) => (
              <li key={s.id} className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-bg-light text-[12px] font-bold text-ink-dim">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <SpotCard
                    id={s.id}
                    name={s.name_ko}
                    district={s.district_name}
                    rating={s.rating}
                    category={s.category}
                    captured={captured.has(s.id)}
                  />
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
