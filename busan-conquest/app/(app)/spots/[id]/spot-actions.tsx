"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { HeartIcon, CheckIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { pushToast } from "@/components/toast";
import {
  toggleWishlist,
  checkInWithGPS,
  type CheckInResult,
} from "@/app/(app)/wishlist/actions";

export function SpotActions({
  spotId,
  spotName,
  isWished: initialWished,
  isCaptured,
  isOnCooldown,
  cooldownUntil,
}: {
  spotId: number;
  spotName: string;
  isWished: boolean;
  isCaptured: boolean;
  isOnCooldown: boolean;
  cooldownUntil: string | null;
}) {
  const [wished, setWished] = useState(initialWished);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "locating">("idle");
  const [pending, startTransition] = useTransition();

  function showSuccessToasts(r: CheckInResult) {
    pushToast({
      variant: "success",
      title: `${spotName} 정복 완료!`,
      description: r.distanceM != null ? `📍 ${r.distanceM}m 거리에서 인증` : undefined,
      emoji: "🎯",
    });
    if (r.capturedDistrictName) {
      pushToast({
        variant: "captured",
        title: `${r.capturedDistrictName} 80% 정복!`,
        description: "이 구역의 80% 이상을 방문했습니다 🚩",
      });
    }
    if (r.oldTierId !== r.newTierId && r.newTierName) {
      pushToast({
        variant: "tier",
        title: `티어 승급 — ${r.newTierName}`,
        description: r.oldTierName ? `${r.oldTierName} → ${r.newTierName}` : undefined,
      });
    }
  }

  function onToggleWishlist() {
    setError(null);
    setWished((w) => !w);
    startTransition(async () => {
      const r = await toggleWishlist(spotId);
      if (!r.ok) {
        setWished(initialWished);
        setError(r.error ?? "오류가 발생했습니다.");
      }
    });
  }

  function onGpsCheckIn() {
    setError(null);
    if (!("geolocation" in navigator)) {
      setError("이 브라우저는 GPS를 지원하지 않습니다. QR 체크인을 사용해 주세요.");
      return;
    }
    setPhase("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const acc = Number.isFinite(pos.coords.accuracy) ? pos.coords.accuracy : null;
        startTransition(async () => {
          const r = await checkInWithGPS(spotId, lat, lng, acc);
          setPhase("idle");
          if (!r.ok) {
            setError(r.error ?? "체크인에 실패했습니다.");
            pushToast({
              variant: "error",
              title: "체크인 실패",
              description: r.error,
            });
          } else {
            showSuccessToasts(r);
          }
        });
      },
      (err) => {
        setPhase("idle");
        const msg =
          err.code === err.PERMISSION_DENIED
            ? "위치 권한이 거부되었습니다. 브라우저 설정에서 허용해 주세요."
            : err.code === err.POSITION_UNAVAILABLE
              ? "GPS 신호를 받을 수 없습니다. 야외에서 다시 시도해 주세요."
              : "위치를 가져오는 중 오류가 발생했습니다.";
        setError(msg);
        pushToast({ variant: "error", title: "GPS 오류", description: msg });
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 0 },
    );
  }

  const cdHours = cooldownUntil
    ? Math.max(0, Math.ceil((new Date(cooldownUntil).getTime() - Date.now()) / 3_600_000))
    : 0;

  const busy = pending || phase === "locating";
  const buttonLabel = isOnCooldown
    ? `${cdHours}시간 후 재체크인`
    : phase === "locating"
      ? "📡 GPS 위치 확인 중..."
      : isCaptured
        ? "✓ 정복 완료 — GPS로 다시 체크인"
        : "📍 GPS로 정복하기";

  return (
    <div className="mt-5">
      <div className="flex gap-2">
        <Button
          type="button"
          onClick={onGpsCheckIn}
          loading={pending}
          disabled={busy || isOnCooldown}
          className="flex-1"
        >
          {buttonLabel}
        </Button>
        <button
          type="button"
          onClick={onToggleWishlist}
          aria-label={wished ? "위시리스트에서 제거" : "위시리스트에 추가"}
          className={clsx(
            "tap flex h-[52px] w-[52px] items-center justify-center rounded-field border-[1.5px] transition active:scale-95",
            wished ? "border-v2-orange bg-v2-orange/10" : "border-line bg-white",
          )}
          disabled={busy}
        >
          <HeartIcon size={22} color={wished ? "#FF6B35" : "#7E8EA8"} filled={wished} />
        </button>
      </div>

      <div className="mt-2 flex items-center justify-between text-[12px]">
        <Link href="/scan" className="font-semibold text-v2-blue underline-offset-2 hover:underline">
          📷 QR로 체크인
        </Link>
        <Link href={`/spots/${spotId}/qr`} className="text-ink-dim">
          이 스팟 QR 보기 →
        </Link>
      </div>

      {isCaptured && !isOnCooldown && (
        <div className="mt-2 flex items-center gap-1 text-[12px] text-v2-green">
          <CheckIcon size={12} color="#34C759" /> 이미 정복한 스팟입니다 (24h 후 재체크인 가능)
        </div>
      )}
      {error && (
        <div role="alert" className="mt-2 text-[12px] font-medium text-v2-red">
          {error}
        </div>
      )}
    </div>
  );
}
