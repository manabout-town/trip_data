// 약관 3종 공통 레이아웃 — 비로그인도 접근 가능
import Link from "next/link";
import { ChevLeft } from "@/components/icons";

const PAGES = [
  { href: "/legal/terms",    label: "이용약관" },
  { href: "/legal/privacy",  label: "개인정보 처리방침" },
  { href: "/legal/location", label: "위치정보 이용약관" },
];

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-[100dvh] max-w-[640px] bg-white">
      <header className="sticky top-0 z-10 border-b border-line bg-white/95 px-5 pb-3 pt-[52px] backdrop-blur">
        <Link
          href="/login"
          className="-ml-1 mb-2 inline-flex items-center gap-1 text-[12px] font-semibold text-ink-dim"
        >
          <ChevLeft />
          돌아가기
        </Link>
        <nav className="flex gap-1">
          {PAGES.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="tap rounded-full border border-line bg-bg px-3 py-1 text-[11px] font-semibold text-ink-mid hover:border-v2-blue hover:text-v2-blue"
            >
              {p.label}
            </Link>
          ))}
        </nav>
      </header>
      <article className="prose prose-sm max-w-none px-5 py-6 text-[14px] leading-7 text-ink">
        {children}
      </article>
    </main>
  );
}
