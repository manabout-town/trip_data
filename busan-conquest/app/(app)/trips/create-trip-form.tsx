"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { pushToast } from "@/components/toast";
import { createTripPlan } from "./actions";

const PRESET_COLORS = ["#3478F6", "#FF6B35", "#34C759", "#AF52DE", "#FFB800", "#FF3B30"];

export function CreateTripForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState("#3478F6");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    fd.set("cover_color", color);
    startTransition(async () => {
      const r = await createTripPlan(fd);
      if (!r.ok) {
        setError(r.error ?? "생성에 실패했습니다.");
        return;
      }
      pushToast({ variant: "success", title: "여행 플랜이 생성되었습니다", emoji: "🗺" });
      setOpen(false);
      if (r.id) router.push(`/trips/${r.id}`);
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="tap flex w-full items-center justify-center gap-2 rounded-card bg-v2-blue py-3.5 text-[14px] font-bold text-white shadow-raised"
      >
        <span className="text-[18px]">＋</span>
        새 여행 플랜 만들기
      </button>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-[18px] border border-v2-blue/40 bg-white p-4 shadow-raised"
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="text-[14px] font-bold text-ink">새 여행 플랜</div>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setError(null);
          }}
          className="text-[12px] font-semibold text-ink-dim"
        >
          닫기
        </button>
      </div>

      <input
        type="text"
        name="title"
        required
        maxLength={60}
        placeholder="플랜 제목 (예: 5월 부산 1박2일 코스)"
        className="mb-2 w-full rounded-field border border-line bg-bg px-3 py-2 text-[14px] outline-none focus:border-v2-blue"
      />
      <textarea
        name="description"
        maxLength={500}
        rows={2}
        placeholder="간단한 메모 (선택)"
        className="mb-2 w-full resize-none rounded-field border border-line bg-bg px-3 py-2 text-[13px] outline-none focus:border-v2-blue"
      />

      <div className="mb-2 flex gap-2">
        <label className="flex-1 text-[11px] font-semibold text-ink-mid">
          시작
          <input
            type="date"
            name="starts_on"
            className="mt-1 w-full rounded-field border border-line bg-bg px-3 py-2 text-[13px] outline-none focus:border-v2-blue"
          />
        </label>
        <label className="flex-1 text-[11px] font-semibold text-ink-mid">
          종료
          <input
            type="date"
            name="ends_on"
            className="mt-1 w-full rounded-field border border-line bg-bg px-3 py-2 text-[13px] outline-none focus:border-v2-blue"
          />
        </label>
      </div>

      <div className="mb-3">
        <div className="mb-1 text-[11px] font-semibold text-ink-mid">커버 색상</div>
        <div className="flex gap-2">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={`색상 ${c}`}
              className="h-8 w-8 rounded-full border-2 transition"
              style={{
                background: c,
                borderColor: color === c ? "#0F1C35" : "transparent",
                transform: color === c ? "scale(1.1)" : undefined,
              }}
            />
          ))}
        </div>
      </div>

      <label className="mb-3 flex items-center gap-2 text-[12px] text-ink-mid">
        <input type="checkbox" name="is_public" className="h-4 w-4 accent-v2-blue" />
        다른 사용자에게 코스를 공개 (선택)
      </label>

      {error && (
        <div role="alert" className="mb-2 text-[12px] font-medium text-v2-red">
          {error}
        </div>
      )}

      <Button type="submit" loading={pending} className="w-full">
        만들기
      </Button>
    </form>
  );
}
