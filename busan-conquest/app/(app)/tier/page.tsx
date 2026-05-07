// TierScreen — v2 HTML 1:1 포팅 (실 user_progress_v + tiers + leaderboard_v)
import { ScreenHeader } from "@/components/screen-header";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUserProgress } from "@/lib/queries";
import type { TierRow, LeaderboardEntry } from "@/lib/db-types";

export const metadata = { title: "랭킹 · Busan Conquest" };
export const dynamic = "force-dynamic";

export default async function TierPage() {
  const supabase = createClient();
  const [progress, tiersRes, lbRes] = await Promise.all([
    getCurrentUserProgress(),
    supabase.from("tiers").select("*").order("rank"),
    supabase.from("leaderboard_v").select("*").limit(20),
  ]);
  const tiers = (tiersRes.data as TierRow[] | null) ?? [];
  const leaderboard = (lbRes.data as LeaderboardEntry[] | null) ?? [];

  const myRank = progress?.tier_id ?? 7;
  const total = progress?.total_spots ?? 0;
  const nextMin = progress?.next_tier_min_spots ?? null;
  const remain = nextMin !== null ? Math.max(0, nextMin - total) : 0;
  const xpPct = nextMin
    ? Math.min(100, Math.round((total / nextMin) * 100))
    : 100;

  const myTier = tiers.find((t) => t.id === myRank);
  const myTierColor = myTier?.color ?? "#3478F6";
  const myTierIcon = myTier?.icon ?? "🗺";

  return (
    <div className="animate-fadeUp">
      <ScreenHeader eyebrow="명예의 전당" title="탐험가 등급">
        {/* 내 등급 카드 */}
        <div
          className="relative overflow-hidden rounded-[20px] p-5 text-white shadow-raised"
          style={{
            background: `linear-gradient(135deg, ${myTierColor}, ${myTierColor}cc)`,
          }}
        >
          <div className="absolute -right-5 -top-5 h-[100px] w-[100px] rounded-full bg-white/10" />
          <div className="absolute -bottom-7 -left-2 h-[80px] w-[80px] rounded-full bg-white/5" />
          <div className="mb-1 text-[11px] tracking-wide opacity-80">
            나의 현재 등급
          </div>
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-[52px] w-[52px] items-center justify-center rounded-[16px] border border-white/30 bg-white/20 text-[26px]">
              {myTierIcon}
            </div>
            <div>
              <div className="text-[20px] font-extrabold">{myTier?.name_ko ?? "여행자"}</div>
              <div className="text-[12px] opacity-80">{myTier?.name_en ?? "Wanderer"}</div>
            </div>
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[11px] opacity-80">
                {total} / {nextMin ?? total} XP
              </span>
              {progress?.next_tier_id && (
                <span className="text-[11px] font-bold">
                  다음:{" "}
                  {tiers.find((t) => t.id === progress.next_tier_id)?.name_ko ?? "MAX"}
                </span>
              )}
            </div>
            <div className="h-[6px] overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-white"
                style={{ width: `${xpPct}%` }}
              />
            </div>
          </div>
          {nextMin && remain > 0 ? (
            <div className="mt-2 text-[11px] opacity-90">
              🔥 스팟 {remain}개만 더 방문하면 다음 등급!
            </div>
          ) : (
            <div className="mt-2 text-[11px] opacity-90">🏆 최고 등급에 도달했습니다</div>
          )}
        </div>
      </ScreenHeader>

      <section className="px-5 pt-4">
        <div className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.15em] text-ink-dim">
          전체 등급표
        </div>
        {tiers.map((t) => {
          const isMe = t.id === myRank;
          const done = t.rank > (myTier?.rank ?? 7); // 더 낮은 rank 번호가 더 높은 등급
          const isAchieved = done || isMe;
          const pct = isMe ? Math.min(98, xpPct) : done ? 100 : 0;
          const color = t.color ?? "#3478F6";
          return (
            <div
              key={t.id}
              className="mb-2 flex items-center gap-3.5 rounded-[18px] border bg-white p-4 shadow-card"
              style={{
                background: isMe ? "rgba(52,120,246,0.08)" : "white",
                borderColor: isMe ? "#3478F6" : "#E0E8F2",
                opacity: isAchieved ? 1 : 0.55,
                boxShadow: isMe ? "0 4px 20px rgba(52,120,246,0.18)" : undefined,
              }}
            >
              <div
                className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-[14px] border-[1.5px] text-[22px]"
                style={{
                  background: isAchieved ? color + "18" : "#EEF2F9",
                  borderColor: isAchieved ? color : "#C8D8EE",
                }}
              >
                {t.icon}
              </div>
              <div className="flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <div
                    className="text-[14px] font-bold"
                    style={{ color: isMe ? "#3478F6" : "#0F1C35" }}
                  >
                    {t.name_ko}
                  </div>
                  {isMe && (
                    <span className="rounded-full bg-v2-blue px-2 py-0.5 text-[9px] font-bold text-white">
                      현재
                    </span>
                  )}
                </div>
                <div className="mb-1 text-[11px] text-ink-dim">
                  {t.name_en} · {t.min_spots}개+
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-bg-light">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${pct}%`,
                      background: "linear-gradient(90deg,#3478F6,#5B9BFF)",
                    }}
                  />
                </div>
              </div>
              <div
                className="rounded-full border px-2.5 py-1 text-[10px] font-bold"
                style={{
                  background: isAchieved ? color + "15" : "#EEF2F9",
                  borderColor: isAchieved ? color + "44" : "#C8D8EE",
                  color: isAchieved ? color : "#B8C3D6",
                }}
              >
                #{t.rank}
              </div>
            </div>
          );
        })}
      </section>

      <section className="px-5 pb-6 pt-6">
        <div className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.15em] text-ink-dim">
          탐험가 랭킹 TOP 20
        </div>
        {leaderboard.length === 0 ? (
          <div className="rounded-card border border-dashed border-line bg-white py-8 text-center text-[13px] text-ink-dim">
            아직 랭킹 데이터가 없습니다. 첫 탐험가가 되어 보세요!
          </div>
        ) : (
          <ul className="overflow-hidden rounded-[18px] border border-line bg-white shadow-card">
            {leaderboard.map((u, i) => (
              <li
                key={u.user_id}
                className="flex items-center gap-3 border-b border-line/60 px-4 py-3 last:border-b-0"
              >
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-extrabold"
                  style={{
                    background: i < 3 ? ["#FFB800", "#A0AAB7", "#CD7F32"][i] : "#EEF2F9",
                    color: i < 3 ? "white" : "#7E8EA8",
                  }}
                >
                  {i + 1}
                </span>
                <span className="text-[18px]">{u.tier_icon ?? "🗺"}</span>
                <div className="flex-1 truncate text-[13px] font-bold text-ink">
                  {u.nickname}
                </div>
                <div className="text-right text-[12px] text-ink-dim">
                  <div className="font-bold text-ink">{u.total_spots}</div>
                  <div className="text-[10px]">스팟</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
