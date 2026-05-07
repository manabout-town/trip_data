"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { MapIcon, HeartIcon, CommunityIcon, StarIcon, GearIcon } from "@/components/icons";

type Tab = {
  id: string;
  href: string;
  label: string;
  Icon: (props: { size?: number; color?: string }) => JSX.Element;
  badge?: string | number;
  dot?: boolean;
};

const TABS: Tab[] = [
  { id: "map",       href: "/map",       label: "지도",     Icon: MapIcon },
  { id: "trips",     href: "/trips",     label: "플랜",     Icon: HeartIcon },
  { id: "community", href: "/community", label: "커뮤니티", Icon: CommunityIcon },
  { id: "tier",      href: "/tier",      label: "랭킹",     Icon: StarIcon },
  { id: "settings",  href: "/settings",  label: "설정",     Icon: GearIcon, dot: true },
];

export function BottomTab({ wishlistCount }: { wishlistCount?: number }) {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[420px] -translate-x-1/2 border-t border-line bg-white/95 backdrop-blur-md"
      aria-label="하단 탐색"
    >
      <ul className="flex items-stretch justify-around px-1 pb-[env(safe-area-inset-bottom)] pt-1.5">
        {TABS.map((t) => {
          const active =
            pathname === t.href ||
            (t.href !== "/map" && pathname.startsWith(t.href)) ||
            (t.id === "map" && (pathname.startsWith("/districts") || pathname.startsWith("/spots") || pathname.startsWith("/wishlist") || pathname.startsWith("/scan")));
          const color = active ? "#3478F6" : "#7E8EA8";
          const badge = t.id === "trips" && wishlistCount ? wishlistCount : t.badge;

          return (
            <li key={t.id} className="relative flex-1">
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className="tap flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold transition active:scale-90"
              >
                <div className="relative">
                  <t.Icon size={24} color={color} />
                  {badge ? (
                    <span className="absolute -right-3 -top-1 min-w-[18px] rounded-full bg-v2-red px-1 text-center text-[9px] font-bold leading-[14px] text-white">
                      {badge}
                    </span>
                  ) : null}
                  {t.dot && (
                    <span className="absolute right-0 top-0 h-1.5 w-1.5 rounded-full bg-v2-red" />
                  )}
                </div>
                <span className={clsx(active ? "text-v2-blue" : "text-ink-dim")}>
                  {t.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
