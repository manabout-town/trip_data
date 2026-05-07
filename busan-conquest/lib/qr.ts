// QR 토큰 생성/검증 (server-only)
// 토큰 포맷: bc1.<spotId>.<base64url(hmac)>
//   - spotId: 정수 (스팟 ID)
//   - hmac: HMAC-SHA256(secret, "bc1|<spotId>")
//   - 만료 없음(스팟에 정적 부착) — 어뷰징 방지는 24h 쿨다운 + GPS 보조
import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const VERSION = "bc1";

function getSecret(): string {
  const s = process.env.QR_SIGNING_SECRET;
  if (!s || s.length < 16) {
    throw new Error(
      "QR_SIGNING_SECRET 환경변수가 비어 있거나 너무 짧습니다(16자 이상 권장).",
    );
  }
  return s;
}

function sign(spotId: number): string {
  const h = createHmac("sha256", getSecret())
    .update(`${VERSION}|${spotId}`)
    .digest("base64url");
  return h;
}

export function makeQrToken(spotId: number): string {
  return `${VERSION}.${spotId}.${sign(spotId)}`;
}

export type ParsedToken =
  | { ok: true; spotId: number }
  | { ok: false; error: string };

export function verifyQrToken(token: string): ParsedToken {
  const parts = token.trim().split(".");
  if (parts.length !== 3) return { ok: false, error: "QR 토큰 형식이 잘못되었습니다." };
  const [v, sidStr, sig] = parts;
  if (v !== VERSION) return { ok: false, error: "지원하지 않는 QR 버전입니다." };

  const spotId = Number(sidStr);
  if (!Number.isFinite(spotId) || spotId <= 0) {
    return { ok: false, error: "QR 토큰의 스팟 ID가 잘못되었습니다." };
  }

  const expected = sign(spotId);
  // 길이가 다르면 timingSafeEqual이 throw → 먼저 검사
  if (expected.length !== sig.length) {
    return { ok: false, error: "QR 서명이 일치하지 않습니다." };
  }
  const eq = timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
  if (!eq) return { ok: false, error: "QR 서명이 일치하지 않습니다." };

  return { ok: true, spotId };
}
