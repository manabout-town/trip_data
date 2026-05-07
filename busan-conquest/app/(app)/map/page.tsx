// MapScreen — v2 HTML 1:1 포팅 (Supabase 실데이터)
import Link from "next/link";
import { ScreenHeader, SectionLabel, StatChip } from "@/components/screen-header";
import { SpotCard } from "@/components/spot-card";
import { BLogo } from "@/components/b-logo";
import { PinIcon } from "@/components/icons";
import {
  getCurrentUserProgress,
  getDistrictsWithProgress,
  getPopularSpots,
  getMyCapturedSpotIds,
} from "@/lib/queries";

export const metadata = { title: "지도 정복 · Busan Conquest" };

const THEMES = [
  { label: "음식", icon: "🍜", bg: "#FFF5EE", accent: "#FF6B35", category: "food" as const },
  { label: "역사", icon: "🏯", bg: "#F0F4FF", accent: "#3478F6", category: "history" as const },
  { label: "자연", icon: "🌿", bg: "#EDFBF0", accent: "#34C759", category: "nature" as const },
];

export default async function MapPage() {
  const [progress, districts, popular, captured] = await Promise.all([
    getCurrentUserProgress(),
    getDistrictsWithProgress(),
    getPopularSpots(5),
    getMyCapturedSpotIds(),
  ]);

  const capturedDistricts = districts.filter((d) => d.is_captured).length;

  return (
    <div className="animate-fadeUp">
      <ScreenHeader
        eyebrow="부산 정복 프로젝트"
        title="지도 정복"
        right={
          <>
            <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[rgba(52,120,246,0.08)]">
              <PinIcon color="#3478F6" size={18} />
            </div>
            <Link
              href="/settings"
              className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full shadow-raised"
              style={{ background: "linear-gradient(135deg,#3478F6,#5B9BFF)" }}
              aria-label="설정"
            >
              <BLogo size={40} color="#FFFFFF" />
            </Link>
          </>
        }
      >
        <div className="flex gap-2">
          <StatChip label="정복 구역" value={`${capturedDistricts}/16`} colorClass="text-v2-blue" />
          <StatChip label="방문 스팟" value={`${progress?.total_spots ?? 0}개`} colorClass="text-v2-green" />
          <StatChip
            label="나의 티어"
            value={progress?.tier_name_ko ?? "여행자"}
            colorClass="text-[#FFB800]"
          />
        </div>
      </ScreenHeader>

      {/* 16개 구·군 정복 카드 */}
      <section className="mx-3 mt-3 rounded-[20px] border border-line bg-white p-3 shadow-raised">
        <SectionLabel>16개 구·군 정복 현황</SectionLabel>
        <div className="grid grid-cols-4 gap-2">
          {districts.map((d) => (
            <Link
              key={d.district_id}
              href={`/districts/${d.district_id}`}
              className="tap rounded-[10px] border p-2 text-center transition active:scale-95"
              style={{
                background: d.is_captured ? d.color_hex + "15" : "#EEF2F9",
                borderColor: d.is_captured ? d.color_hex : "#C8D8EE",
              }}
            >
              <div
                className="text-[11px] font-bold leading-tight"
                style={{ color: d.is_captured ? d.color_hex : "#3D4E6B" }}
              >
                {d.district_name}
              </div>
              <div className="mt-0.5 text-[9px] text-ink-dim">
                {d.visited_count}/{d.total_spots}
              </div>
              <div
                className="mx-auto mt-1 h-1 w-full overflow-hidden rounded-full bg-line"
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, d.progress_pct)}%`,
                    background: d.is_captured ? d.color_hex : "#3478F6",
                  }}
                />
              </div>
            </Link>
          ))}
        </div>

        {/* 범례 */}
        <div className="mt-3 flex items-center justify-end gap-3 text-[10px] text-ink-dim">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-v2-blue" />
            정복
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-sm border border-line-strong bg-bg-light" />
            미정복
          </span>
        </div>
      </section>

      {/* 테마 탐험 */}
      <section className="px-3 pt-3">
        <SectionLabel>테마 탐험</SectionLabel>
        <div className="flex gap-2">
          {THEMES.map((t) => (
            <Link
              key={t.label}
              href={`/spots?cat=${t.category}`}
              className="tap card-hover flex-1 rounded-card border p-3 shadow-card transition"
              style={{ background: t.bg, borderColor: t.accent + "22" }}
            >
              <div className="text-[22px]">{t.icon}</div>
              <div className="text-[13px] font-bold text-ink">{t.label}</div>
              <div className="text-[10px] text-ink-dim">스팟 보기</div>
              <div className="mt-2 h-[3px] overflow-hidden rounded-full" style={{ background: t.accent + "22" }}>
                <div className="h-full w-3/5 rounded-full" style={{ background: t.accent }} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 인기 스팟 */}
      <section className="px-3 pb-6 pt-3">
        <SectionLabel
          action={
            <Link href="/spots" className="text-[12px] font-semibold text-v2-blue">
              전체보기
            </Link>
          }
        >
          인기 스팟
        </SectionLabel>
        {popular.map((spot) => (
          <SpotCard
            key={spot.id}
            id={spot.id}
            name={spot.name_ko}
            district={spot.district_name}
            rating={spot.rating}
            category={spot.category}
            captured={captured.has(spot.id)}
          />
        ))}
      </section>
    </div>
  );
}
