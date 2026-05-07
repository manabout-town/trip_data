"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { pushToast } from "@/components/toast";
import { checkInWithQR } from "@/app/(app)/wishlist/actions";

export function ScannerClient() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [manualToken, setManualToken] = useState("");
  const [scanning, setScanning] = useState(true);
  const [pending, startTransition] = useTransition();

  // 동적 import — html5-qrcode는 클라이언트 전용
  useEffect(() => {
    let stopped = false;
    let scanner: { stop: () => Promise<void>; clear: () => void } | null = null;
    const elementId = "qr-scanner-region";

    (async () => {
      try {
        const mod = await import("html5-qrcode");
        if (stopped) return;
        const Html5Qrcode = mod.Html5Qrcode;
        const instance = new Html5Qrcode(elementId, /* verbose */ false);
        scanner = {
          stop: () => instance.stop().catch(() => {}),
          clear: () => instance.clear(),
        };

        await instance.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          (decoded) => {
            if (stopped) return;
            stopped = true; // 중복 호출 방지
            void instance.stop().then(() => instance.clear());
            handleToken(decoded);
          },
          () => {
            /* per-frame errors는 무시 */
          },
        );
      } catch (e) {
        const msg = e instanceof Error ? e.message : "카메라를 시작할 수 없습니다.";
        setError(`카메라 오류: ${msg}. 아래에 토큰을 직접 입력해 주세요.`);
        setScanning(false);
      }
    })();

    return () => {
      stopped = true;
      scanner?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleToken(token: string) {
    setScanning(false);
    startTransition(async () => {
      const r = await checkInWithQR(token);
      if (!r.ok) {
        setError(r.error ?? "QR 체크인에 실패했습니다.");
        pushToast({ variant: "error", title: "체크인 실패", description: r.error });
        return;
      }
      pushToast({
        variant: "success",
        title: "QR 체크인 성공!",
        description: r.totalSpots ? `누적 스팟 ${r.totalSpots}개` : undefined,
        emoji: "🎯",
      });
      if (r.capturedDistrictName) {
        pushToast({
          variant: "captured",
          title: `${r.capturedDistrictName} 80% 정복!`,
        });
      }
      if (r.oldTierId !== r.newTierId && r.newTierName) {
        pushToast({
          variant: "tier",
          title: `티어 승급 — ${r.newTierName}`,
          description: r.oldTierName ? `${r.oldTierName} → ${r.newTierName}` : undefined,
        });
      }
      router.replace("/map");
    });
  }

  function onManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    const t = manualToken.trim();
    if (!t) return;
    handleToken(t);
  }

  return (
    <div className="space-y-4">
      <div
        id="qr-scanner-region"
        ref={containerRef}
        className="aspect-square w-full overflow-hidden rounded-card border border-line bg-black"
      />
      {scanning && !error && (
        <div className="text-center text-[12px] text-ink-dim">
          📷 카메라가 시작되면 QR 코드를 화면 중앙에 맞춰 주세요
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-field border border-v2-red/30 bg-v2-red/[0.06] px-3 py-2 text-[12px] text-v2-red">
          {error}
        </div>
      )}

      <details className="rounded-card border border-line bg-white p-4">
        <summary className="cursor-pointer text-[13px] font-bold text-ink">
          토큰 직접 입력
        </summary>
        <form onSubmit={onManualSubmit} className="mt-3 flex gap-2">
          <input
            value={manualToken}
            onChange={(e) => setManualToken(e.target.value)}
            placeholder="bc1.<spotId>.<signature>"
            className="flex-1 rounded-field border border-line bg-bg px-3 py-2 text-[13px] outline-none focus:border-v2-blue"
          />
          <Button type="submit" loading={pending}>
            확인
          </Button>
        </form>
        <p className="mt-2 text-[11px] text-ink-dim">
          카메라가 동작하지 않을 때 QR 옆에 인쇄된 토큰을 입력해 주세요.
        </p>
      </details>
    </div>
  );
}
