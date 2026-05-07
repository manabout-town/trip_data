"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { pushToast } from "@/components/toast";
import { createPost } from "./actions";

export function ComposePost({
  recentSpots,
}: {
  recentSpots: { id: number; name_ko: string; district_id: number }[];
}) {
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const [spotId, setSpotId] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const fd = new FormData();
    fd.set("body", body);
    fd.set("spot_id", spotId);
    startTransition(async () => {
      const r = await createPost(fd);
      if (!r.ok) {
        setError(r.error ?? "작성에 실패했습니다.");
        return;
      }
      pushToast({
        variant: "success",
        title: "후기가 등록되었습니다",
        emoji: "📝",
      });
      setBody("");
      setSpotId("");
      setOpen(false);
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="tap mb-3 flex w-full items-center gap-2 rounded-[18px] border border-line bg-white px-4 py-3 text-left text-[13px] text-ink-dim shadow-card transition"
      >
        <span className="text-[18px]">📝</span>
        오늘의 정복 후기를 남겨 보세요...
      </button>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mb-3 rounded-[18px] border border-v2-blue/40 bg-white p-4 shadow-raised"
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="text-[13px] font-bold text-ink">새 후기 작성</div>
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

      {recentSpots.length > 0 && (
        <label className="mb-2 block text-[12px] font-semibold text-ink-mid">
          관련 스팟 (선택)
          <select
            value={spotId}
            onChange={(e) => setSpotId(e.target.value)}
            className="mt-1 w-full rounded-field border border-line bg-bg px-3 py-2 text-[13px] text-ink outline-none focus:border-v2-blue"
          >
            <option value="">선택 안 함 (자유 글)</option>
            {recentSpots.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name_ko}
              </option>
            ))}
          </select>
        </label>
      )}

      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="이 스팟의 인상은 어땠나요? (1~500자)"
        maxLength={500}
        rows={4}
        className="w-full resize-none rounded-field border border-line bg-bg px-3 py-2 text-[14px] text-ink outline-none focus:border-v2-blue"
        required
      />
      <div className="mt-1 flex items-center justify-between text-[11px] text-ink-dim">
        <span>{body.length} / 500</span>
        <span className="text-ink-faint">사진 업로드는 향후 추가 예정</span>
      </div>

      {error && (
        <div role="alert" className="mt-2 text-[12px] font-medium text-v2-red">
          {error}
        </div>
      )}

      <Button
        type="submit"
        loading={pending}
        disabled={body.trim().length === 0}
        className="mt-3 w-full"
      >
        등록하기
      </Button>
    </form>
  );
}
