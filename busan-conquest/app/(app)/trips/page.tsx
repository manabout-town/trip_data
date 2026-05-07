// 여행 플랜 목록 + 새 플랜 생성 (명세 4번 핵심 기능: 여행 설계 및 관리)
import Link from "next/link";
import { ScreenHeader } from "@/components/screen-header";
import { createClient } from "@/lib/supabase/server";
import type { TripPlanProgress } from "@/lib/db-types";
import { CreateTripForm } from "./create-trip-form";

export const metadata = { title: "여행 플랜 · Busan Conquest" };
export const dynamic = "force-dynamic";

export default async function TripsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("trip_plan_progress_v")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  const plans = (data as TripPlanProgress[] | null) ?? [];

  return (
    <div className="animate-fadeUp">
      <ScreenHeader eyebrow="My Trip Course" title="여행 플랜">
        <p className="text-[12px] text-ink-dim">
          정복하고 싶은 스팟을 묶어 나만의 부산 정복 코스를 만들어 보세요.
        </p>
      </ScreenHeader>

      <div className="px-3 py-4">
        <CreateTripForm />

        {plans.length === 0 ? (
          <div className="mt-4 rounded-card border border-dashed border-line bg-white py-12 text-center text-[13px] text-ink-dim">
            아직 여행 플랜이 없습니다.
            <div className="mt-1 text-[12px]">위에서 첫 코스를 만들어 보세요.</div>
          </div>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {plans.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/trips/${p.id}`}
                  className="tap card-hover flex items-stretch overflow-hidden rounded-card border border-line bg-white shadow-card transition active:scale-[0.99]"
                >
                  <div className="w-2 shrink-0" style={{ background: p.cover_color }} />
                  <div className="flex-1 p-4">
                    <div className="mb-1 flex items-center gap-2">
                      <h3 className="flex-1 truncate text-[15px] font-extrabold text-ink">
                        {p.title}
                      </h3>
                      {p.is_public && (
                        <span className="rounded-full bg-v2-blue/10 px-2 py-0.5 text-[10px] font-bold text-v2-blue">
                          공개
                        </span>
                      )}
                    </div>
                    {p.description && (
                      <p className="line-clamp-2 text-[12px] text-ink-mid">{p.description}</p>
                    )}
                    <div className="mt-2 flex items-center gap-2 text-[11px] text-ink-dim">
                      <span>📍 {p.spot_count}개 스팟</span>
                      <span>·</span>
                      <span className="font-bold text-v2-blue">
                        {p.visited_count}/{p.spot_count} 정복 ({p.progress_pct}%)
                      </span>
                      {p.starts_on && (
                        <>
                          <span>·</span>
                          <span>📅 {p.starts_on.slice(5)}{p.ends_on ? ` ~ ${p.ends_on.slice(5)}` : ""}</span>
                        </>
                      )}
                    </div>
                    <div className="mt-2 h-[5px] overflow-hidden rounded-full bg-bg-light">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, Number(p.progress_pct))}%`,
                          background: p.cover_color,
                        }}
                      />
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
