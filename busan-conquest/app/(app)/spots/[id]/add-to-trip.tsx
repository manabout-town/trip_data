"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { pushToast } from "@/components/toast";
import { addSpotToTrip } from "@/app/(app)/trips/actions";

export function AddToTrip({
  spotId,
  trips,
}: {
  spotId: number;
  trips: { id: number; title: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [tripId, setTripId] = useState<string>(String(trips[0]?.id ?? ""));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (trips.length === 0) {
    return (
      <Link
        href="/trips"
        className="tap mt-3 inline-flex w-full items-center justify-center gap-1 rounded-field border border-line bg-white py-2.5 text-[12px] font-semibold text-ink-mid"
      >
        🗺 먼저 여행 플랜을 만드세요 →
      </Link>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="tap mt-3 inline-flex w-full items-center justify-center gap-1 rounded-field border border-line bg-white py-2.5 text-[12px] font-semibold text-ink-mid hover:border-v2-blue hover:text-v2-blue"
      >
        🗺 내 여행 플랜에 추가
      </button>
    );
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const id = parseInt(tripId, 10);
    if (Number.isNaN(id)) return;
    startTransition(async () => {
      const r = await addSpotToTrip(id, spotId);
      if (!r.ok) {
        setError(r.error ?? "추가에 실패했습니다.");
        return;
      }
      const trip = trips.find((t) => t.id === id);
      pushToast({
        variant: "success",
        title: "플랜에 추가되었습니다",
        description: trip ? `📍 ${trip.title}` : undefined,
        emoji: "🗺",
      });
      setOpen(false);
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mt-3 flex flex-col gap-2 rounded-field border border-v2-blue/30 bg-v2-blue/[0.04] p-3"
    >
      <label className="text-[12px] font-semibold text-ink-mid">
        추가할 플랜
        <select
          value={tripId}
          onChange={(e) => setTripId(e.target.value)}
          className="mt-1 w-full rounded-field border border-line bg-white px-3 py-2 text-[13px] text-ink outline-none focus:border-v2-blue"
        >
          {trips.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <div role="alert" className="text-[12px] font-medium text-v2-red">
          {error}
        </div>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="tap flex-1 rounded-field border border-line bg-white py-2 text-[12px] font-semibold text-ink-mid"
        >
          취소
        </button>
        <Button type="submit" loading={pending} className="flex-1 py-2 text-[12px]">
          추가
        </Button>
      </div>
    </form>
  );
}
