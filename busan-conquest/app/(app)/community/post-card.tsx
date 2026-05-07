"use client";

import { useState, useTransition } from "react";
import { clsx } from "clsx";
import type { PostWithMeta } from "@/lib/db-types";
import { pushToast } from "@/components/toast";
import { togglePostLike, reportPost, deletePost } from "./actions";

const REASON_LABEL: Record<"spam" | "inappropriate" | "harassment" | "other", string> = {
  spam: "스팸/광고",
  inappropriate: "부적절한 내용",
  harassment: "비방/괴롭힘",
  other: "기타",
};

function relTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60_000);
  if (m < 1) return "방금 전";
  if (m < 60) return `${m}분 전`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}시간 전`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}일 전`;
  return new Date(iso).toLocaleDateString("ko-KR");
}

export function PostCard({
  post,
  liked: initialLiked,
  isMine,
}: {
  post: PostWithMeta;
  liked: boolean;
  isMine: boolean;
}) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(post.like_count);
  const [reportOpen, setReportOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function onLike() {
    const next = !liked;
    setLiked(next);
    setCount((c) => c + (next ? 1 : -1));
    startTransition(async () => {
      const r = await togglePostLike(post.id);
      if (!r.ok) {
        // rollback
        setLiked(!next);
        setCount((c) => c + (next ? -1 : 1));
        pushToast({ variant: "error", title: "처리에 실패했습니다", description: r.error });
      }
    });
  }

  function onDelete() {
    if (!confirm("이 게시글을 삭제하시겠습니까? 되돌릴 수 없습니다.")) return;
    startTransition(async () => {
      const r = await deletePost(post.id);
      if (!r.ok) {
        pushToast({ variant: "error", title: "삭제 실패", description: r.error });
      } else {
        pushToast({ variant: "success", title: "게시글이 삭제되었습니다" });
      }
    });
  }

  const tierColor = post.author_tier_color ?? "#3478F6";

  return (
    <li className="rounded-[18px] border border-line bg-white p-4 shadow-card">
      <header className="mb-2.5 flex items-center gap-2.5">
        <div
          className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[12px] border-[1.5px] text-[16px]"
          style={{ background: tierColor + "18", borderColor: tierColor + "44" }}
        >
          {post.author_tier_icon ?? "🗺"}
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="truncate text-[13px] font-bold text-ink">
            {post.author_tier_name ? `${post.author_tier_name} ` : ""}
            {post.author_nickname ?? "탈퇴한 사용자"}
          </div>
          <div className="text-[11px] text-ink-dim">
            {relTime(post.created_at)}
            {post.spot_name && (
              <>
                {" · 📍 "}
                <a
                  href={`/spots/${post.spot_id}`}
                  className="hover:underline"
                  style={{ color: post.district_color ?? "#3478F6" }}
                >
                  {post.spot_name}
                </a>
              </>
            )}
          </div>
        </div>
        {isMine ? (
          <button
            type="button"
            onClick={onDelete}
            className="text-[11px] font-semibold text-ink-dim hover:text-v2-red"
          >
            삭제
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            aria-label="신고"
            className="text-[14px] text-ink-dim hover:text-v2-red"
          >
            ⋮
          </button>
        )}
      </header>

      <p className="whitespace-pre-wrap text-[13px] leading-7 text-ink-mid">{post.body}</p>

      {post.photo_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.photo_url}
          alt=""
          className="mt-2 max-h-[300px] w-full rounded-[12px] border border-line object-cover"
        />
      )}

      <div className="mt-3 flex items-center gap-4">
        <button
          type="button"
          onClick={onLike}
          disabled={pending}
          className={clsx(
            "tap flex items-center gap-1 text-[12px] transition",
            liked ? "text-v2-red" : "text-ink-dim hover:text-v2-red",
          )}
        >
          <span className="text-[15px]">{liked ? "❤" : "♡"}</span>
          {count}
        </button>
        <span className="flex items-center gap-1 text-[12px] text-ink-dim">
          <span className="text-[15px]">💬</span>
          0
        </span>
      </div>

      {reportOpen && (
        <ReportDialog
          postId={post.id}
          onClose={() => setReportOpen(false)}
        />
      )}
    </li>
  );
}

function ReportDialog({
  postId,
  onClose,
}: {
  postId: number;
  onClose: () => void;
}) {
  const [reason, setReason] = useState<"spam" | "inappropriate" | "harassment" | "other">(
    "inappropriate",
  );
  const [detail, setDetail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const r = await reportPost({
        post_id: postId,
        reason,
        detail: detail.trim() || undefined,
      });
      if (!r.ok) {
        setError(r.error ?? "신고 처리에 실패했습니다.");
        return;
      }
      pushToast({
        variant: "success",
        title: "신고가 접수되었습니다",
        description: "검토 후 조치됩니다.",
      });
      onClose();
    });
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 backdrop-blur-sm"
      role="dialog"
      aria-label="게시글 신고"
    >
      <form
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] animate-fadeUp rounded-t-[24px] border border-line border-b-0 bg-white p-5 pb-8"
      >
        <div className="mb-3 text-center">
          <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-line-strong" />
          <div className="text-[16px] font-extrabold text-ink">게시글 신고</div>
          <div className="mt-1 text-[12px] text-ink-dim">
            동일 글에 신고가 누적되면 자동 비공개 처리됩니다.
          </div>
        </div>

        <fieldset className="mb-3 space-y-1.5">
          {(Object.entries(REASON_LABEL) as Array<[typeof reason, string]>).map(
            ([key, label]) => (
              <label
                key={key}
                className={clsx(
                  "flex cursor-pointer items-center gap-2.5 rounded-field border px-3 py-2.5 transition",
                  reason === key ? "border-v2-blue bg-v2-blue/5" : "border-line bg-white",
                )}
              >
                <input
                  type="radio"
                  name="reason"
                  value={key}
                  checked={reason === key}
                  onChange={() => setReason(key)}
                  className="accent-v2-blue"
                />
                <span className="text-[13px] text-ink">{label}</span>
              </label>
            ),
          )}
        </fieldset>

        <textarea
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          placeholder="추가 설명 (선택, 300자 이내)"
          maxLength={300}
          rows={3}
          className="w-full resize-none rounded-field border border-line bg-bg px-3 py-2 text-[13px] outline-none focus:border-v2-blue"
        />

        {error && (
          <div role="alert" className="mt-2 text-[12px] font-medium text-v2-red">
            {error}
          </div>
        )}

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="tap flex-1 rounded-field border border-line bg-white py-3 text-[13px] font-bold text-ink-mid"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={pending}
            className="tap flex-1 rounded-field bg-v2-red py-3 text-[13px] font-bold text-white shadow-raised disabled:opacity-60"
          >
            {pending ? "처리 중..." : "신고 접수"}
          </button>
        </div>
      </form>
    </div>
  );
}
