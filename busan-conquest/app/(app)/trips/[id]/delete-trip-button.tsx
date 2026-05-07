"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { pushToast } from "@/components/toast";
import { deleteTripPlan } from "../actions";

export function DeleteTripButton({ id }: { id: number }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onClick() {
    if (!confirm("이 여행 플랜을 삭제하시겠습니까?")) return;
    startTransition(async () => {
      const r = await deleteTripPlan(id);
      if (!r.ok) {
        pushToast({ variant: "error", title: "삭제 실패", description: r.error });
      } else {
        pushToast({ variant: "success", title: "여행 플랜이 삭제되었습니다" });
        router.replace("/trips");
      }
    });
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      className="rounded-full border border-v2-red/30 bg-v2-red/[0.06] px-3 py-1 text-[12px] font-bold text-v2-red"
    >
      삭제
    </button>
  );
}
