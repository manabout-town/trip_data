// v2 HTML 모든 화면이 공유하는 상단 헤더 패턴
import type { ReactNode } from "react";

export function ScreenHeader({
  eyebrow,
  title,
  right,
  children,
}: {
  eyebrow?: string;
  title: string;
  right?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-line bg-white px-5 pb-4 pt-[52px]">
      <div className="mb-3.5 flex items-end justify-between gap-3">
        <div>
          {eyebrow && (
            <div className="mb-1 text-[12px] uppercase tracking-[0.18em] text-ink-dim">
              {eyebrow}
            </div>
          )}
          <h1 className="text-[24px] font-extrabold tracking-tight text-ink">{title}</h1>
        </div>
        {right && <div className="flex items-center gap-2.5">{right}</div>}
      </div>
      {children}
    </header>
  );
}

export function SectionLabel({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-2.5 flex items-center justify-between">
      <div className="text-[12px] font-bold uppercase tracking-[0.15em] text-ink-dim">
        {children}
      </div>
      {action}
    </div>
  );
}

export function StatChip({
  label,
  value,
  colorClass = "text-v2-blue",
}: {
  label: string;
  value: string | number;
  colorClass?: string;
}) {
  return (
    <div className="flex-1 rounded-field border border-line bg-bg px-3 py-2.5">
      <div className={`text-[15px] font-extrabold ${colorClass}`}>{value}</div>
      <div className="mt-0.5 text-[10px] text-ink-dim">{label}</div>
    </div>
  );
}
