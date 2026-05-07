// 스팟별 QR 인쇄용 페이지 — 운영자가 종이로 출력해 스팟에 부착
import Link from "next/link";
import QRCode from "qrcode";
import { notFound } from "next/navigation";
import { ChevLeft } from "@/components/icons";
import { createClient } from "@/lib/supabase/server";
import { makeQrToken } from "@/lib/qr";
import type { SpotRow, DistrictRow } from "@/lib/db-types";

export const dynamic = "force-dynamic";
export const metadata = { title: "스팟 QR · Busan Conquest" };

export default async function SpotQrPage({ params }: { params: { id: string } }) {
  const spotId = parseInt(params.id, 10);
  if (Number.isNaN(spotId)) notFound();

  const supabase = createClient();
  const { data: spotData } = await supabase
    .from("spots")
    .select("id, name_ko, name_en, district_id")
    .eq("id", spotId)
    .maybeSingle();
  const spot = spotData as Pick<SpotRow, "id" | "name_ko" | "name_en" | "district_id"> | null;
  if (!spot) notFound();

  const { data: distData } = await supabase
    .from("districts")
    .select("name_ko, color_hex")
    .eq("id", spot.district_id)
    .maybeSingle();
  const district = distData as Pick<DistrictRow, "name_ko" | "color_hex"> | null;

  const token = makeQrToken(spotId);
  // SVG 문자열로 생성 (서버 사이드)
  const qrSvg = await QRCode.toString(token, {
    type: "svg",
    margin: 2,
    width: 320,
    color: { dark: "#0F1C35", light: "#FFFFFF" },
  });

  return (
    <div className="animate-fadeUp">
      <header className="border-b border-line bg-white px-5 pb-4 pt-[52px]">
        <Link
          href={`/spots/${spotId}`}
          className="-ml-1 mb-2 inline-flex items-center gap-1 text-[12px] font-semibold text-ink-dim"
        >
          <ChevLeft />
          스팟 상세로
        </Link>
        <h1 className="text-[20px] font-extrabold text-ink">QR 인쇄용 라벨</h1>
        <p className="mt-1 text-[12px] text-ink-dim">
          이 페이지를 인쇄하여 스팟에 부착하세요. 사용자가 카메라로 비추면 정복됩니다.
        </p>
      </header>

      <div className="px-5 py-5">
        {/* 인쇄 영역 */}
        <div
          className="rounded-[20px] border-2 border-dashed border-line bg-white p-6 text-center"
          style={{ borderColor: district?.color_hex ?? "#3478F6" }}
        >
          <div
            className="mx-auto mb-4 inline-block rounded-full px-3 py-1 text-[11px] font-bold"
            style={{
              background: (district?.color_hex ?? "#3478F6") + "15",
              color: district?.color_hex ?? "#3478F6",
            }}
          >
            📍 {district?.name_ko}
          </div>
          <h2 className="text-[24px] font-extrabold text-ink">{spot.name_ko}</h2>
          {spot.name_en && (
            <div className="mt-1 text-[13px] text-ink-dim">{spot.name_en}</div>
          )}

          <div
            className="mx-auto mt-5 inline-block rounded-card bg-white p-3 shadow-card"
            // 신뢰할 수 있는 서버 생성 SVG
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />

          <div className="mt-4 text-[11px] text-ink-dim">
            Busan Conquest · 부산 정복 프로젝트
          </div>
          <div className="mt-1 break-all font-mono text-[10px] text-ink-faint">
            {token}
          </div>
        </div>

        <div className="mt-4 rounded-card border border-line bg-bg p-4 text-[12px] leading-6 text-ink-mid">
          <strong className="text-ink">사용 안내</strong>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            <li>QR을 사용자가 카메라로 비추면 자동으로 체크인됩니다</li>
            <li>같은 사용자는 24시간 후에만 재체크인 가능합니다</li>
            <li>토큰은 HMAC-SHA256으로 서명되어 위변조가 차단됩니다</li>
            <li>운영 환경에서는 <code>QR_SIGNING_SECRET</code>을 변경하면 모든 QR이 무효화됩니다</li>
          </ul>
        </div>

        <div className="mt-4 flex gap-2 print:hidden">
          <Link
            href={`/spots/${spotId}`}
            className="tap flex-1 rounded-field border border-line bg-white py-3 text-center text-[13px] font-bold text-ink-mid"
          >
            ← 돌아가기
          </Link>
          <PrintButton />
        </div>
      </div>
    </div>
  );
}

function PrintButton() {
  return (
    <a
      href="javascript:window.print()"
      className="tap flex-1 rounded-field bg-v2-blue py-3 text-center text-[13px] font-bold text-white shadow-raised"
    >
      🖨 인쇄하기
    </a>
  );
}
