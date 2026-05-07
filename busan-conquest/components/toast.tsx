"use client";

import { useEffect, useState } from "react";
import { clsx } from "clsx";

export type ToastVariant = "success" | "tier" | "captured" | "error";

export type ToastMessage = {
  id: number;
  variant: ToastVariant;
  title: string;
  description?: string;
  emoji?: string;
};

let counter = 0;
type Listener = (m: ToastMessage) => void;
const listeners = new Set<Listener>();

export function pushToast(m: Omit<ToastMessage, "id">) {
  const msg: ToastMessage = { ...m, id: ++counter };
  listeners.forEach((l) => l(msg));
}

export function ToastHost() {
  const [items, setItems] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const fn: Listener = (m) => {
      setItems((prev) => [...prev, m]);
      const ttl = m.variant === "tier" || m.variant === "captured" ? 5000 : 2800;
      setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== m.id));
      }, ttl);
    };
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-3 z-[100] mx-auto flex max-w-[420px] flex-col items-center gap-2 px-3"
    >
      {items.map((t) => (
        <div
          key={t.id}
          role={t.variant === "error" ? "alert" : "status"}
          className={clsx(
            "pointer-events-auto w-full animate-fadeUp rounded-card border px-4 py-3 shadow-raised backdrop-blur",
            t.variant === "error" &&
              "border-v2-red/30 bg-v2-red/[0.08] text-v2-red",
            t.variant === "success" &&
              "border-v2-blue/25 bg-white text-ink",
            t.variant === "tier" &&
              "border-[#FFB800]/40 bg-gradient-to-r from-[#FFF8E1] to-white text-ink",
            t.variant === "captured" &&
              "border-v2-blue/40 bg-gradient-to-r from-[#EAF2FF] to-white text-ink",
          )}
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 text-[22px]" aria-hidden>
              {t.emoji ??
                (t.variant === "tier"
                  ? "🏅"
                  : t.variant === "captured"
                    ? "🚩"
                    : t.variant === "error"
                      ? "⚠"
                      : "✓")}
            </span>
            <div className="flex-1">
              <div className="text-[14px] font-bold">{t.title}</div>
              {t.description && (
                <div className="mt-0.5 text-[12px] text-ink-mid">
                  {t.description}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
