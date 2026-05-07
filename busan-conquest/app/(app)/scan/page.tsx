// QR 스캔 화면 — 카메라 스트림으로 토큰 디코딩 → Server Action으로 검증
import { Suspense } from "react";
import { ScreenHeader } from "@/components/screen-header";
import { ScannerClient } from "./scanner-client";

export const metadata = { title: "QR 체크인 · Busan Conquest" };

export default function ScanPage() {
  return (
    <div className="animate-fadeUp">
      <ScreenHeader eyebrow="QR 체크인" title="스팟 QR 스캔">
        <p className="text-[12px] text-ink-dim">
          각 스팟에 부착된 QR 코드를 비추면 자동으로 정복됩니다. 24시간 쿨다운이 적용됩니다.
        </p>
      </ScreenHeader>

      <div className="px-4 py-4">
        <Suspense fallback={<div className="text-center text-ink-dim">카메라 준비 중...</div>}>
          <ScannerClient />
        </Suspense>
      </div>
    </div>
  );
}
