// SettingsScreen — v2 HTML 포팅 + 실 사용자 프로필 + 로그아웃
import Link from "next/link";
import { ScreenHeader } from "@/components/screen-header";
import { ChevRight } from "@/components/icons";
import { BLogo } from "@/components/b-logo";
import { signOut } from "@/app/login/actions";
import { getCurrentUserProgress } from "@/lib/queries";

export const metadata = { title: "설정 · Busan Conquest" };
export const dynamic = "force-dynamic";

type Item = { label: string; href?: string };
const GROUPS: { sec: string; items: Item[] }[] = [
  { sec: "앱 설정", items: [
    { label: "알림 설정" },
    { label: "위치 서비스" },
    { label: "언어 설정" },
    { label: "테마" },
  ]},
  { sec: "계정", items: [
    { label: "개인정보 수정" },
    { label: "비밀번호 변경" },
    { label: "연결된 소셜 계정" },
  ]},
  { sec: "약관 및 정책", items: [
    { label: "서비스 이용약관",   href: "/legal/terms" },
    { label: "개인정보 처리방침", href: "/legal/privacy" },
    { label: "위치정보 이용약관", href: "/legal/location" },
  ]},
  { sec: "기타", items: [
    { label: "앱 버전 v2.1.0" },
    { label: "문의하기" },
  ]},
];

export default async function SettingsPage() {
  const progress = await getCurrentUserProgress();

  return (
    <div className="animate-fadeUp">
      <ScreenHeader title="설정">
        {/* Profile */}
        <div className="flex items-center gap-3.5 rounded-[18px] border border-line bg-bg p-4">
          <div
            className="h-[54px] w-[54px] overflow-hidden rounded-full shadow-raised"
            style={{ background: "linear-gradient(135deg,#3478F6,#5B9BFF)" }}
          >
            <BLogo size={54} color="#FFFFFF" />
          </div>
          <div className="flex-1 overflow-hidden">
            <div className="truncate text-[16px] font-bold text-ink">
              탐험가 {progress?.nickname ?? "사용자"}
            </div>
            <div className="truncate text-[12px] text-ink-dim">{progress?.email ?? ""}</div>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-v2-blue" />
              <span className="text-[11px] font-semibold text-v2-blue">
                {progress?.tier_name_ko ?? "여행자"} 등급 · 총 {progress?.total_spots ?? 0}개 스팟
              </span>
            </div>
          </div>
          <ChevRight color="#3478F6" />
        </div>
      </ScreenHeader>

      <div className="px-5 pt-3">
        {GROUPS.map((g) => (
          <section key={g.sec} className="mb-4">
            <div className="mb-2 pl-1 text-[11px] font-bold uppercase tracking-[0.15em] text-ink-dim">
              {g.sec}
            </div>
            <ul className="overflow-hidden rounded-[18px] border border-line bg-white shadow-card">
              {g.items.map((item, i) => {
                const inner = (
                  <>
                    <span className="text-[14px] text-ink">{item.label}</span>
                    <ChevRight />
                  </>
                );
                const className = "flex items-center justify-between px-4 py-3.5";
                const style = {
                  borderBottom: i < g.items.length - 1 ? "0.5px solid #E0E8F2" : "none",
                };
                return (
                  <li key={item.label} style={style}>
                    {item.href ? (
                      <Link href={item.href} className={`${className} tap`}>
                        {inner}
                      </Link>
                    ) : (
                      <div className={className}>{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        <form action={signOut}>
          <button
            type="submit"
            className="tap w-full rounded-field border border-v2-red/25 bg-v2-red/[0.06] py-3.5 text-[14px] font-bold text-v2-red transition active:scale-[0.98]"
          >
            로그아웃
          </button>
        </form>

        <div className="pt-3 text-center text-[10px] text-ink-faint">
          Busan Conquest v2.1.0 · © 2026 부산 정복 프로젝트팀
        </div>
      </div>
    </div>
  );
}
