/**
 * 한국관광공사 OpenAPI → Supabase spots 동기화 스크립트
 *
 * 사용:
 *   1) .env.local에 TOUR_API_KEY, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY 설정
 *   2) npx tsx scripts/sync-tour-spots.ts
 *
 * 동작:
 *   - 16개 구·군별로 KorService2.areaBasedList2 호출
 *   - 결과를 spots 테이블에 upsert (contentid를 외부 키로 매핑)
 *   - 반려동물 동반·의료관광 데이터에서 매칭되는 스팟에 태그 부여
 *
 * 주의:
 *   - 본 스크립트는 운영자가 수동/주기 실행하는 데이터 동기화 용도
 *   - 1일 1회 실행을 권장 (한국관광공사 OpenAPI 일일 호출 한도 고려)
 */

import { createClient } from "@supabase/supabase-js";
import {
  fetchBusanSpots,
  fetchPetFriendlySpots,
  fetchMedicalTourSpots,
  BUSAN_SIGUNGU,
  type KorTourItem,
} from "../lib/tour-api";
import type { Database } from "../types/database";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("환경변수 NEXT_PUBLIC_SUPABASE_URL · SUPABASE_SERVICE_ROLE_KEY가 필요합니다.");
  process.exit(1);
}

const supabase = createClient<Database>(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function inferCategory(item: KorTourItem): "history" | "nature" | "food" | "culture" | "view" | "shopping" {
  const cat = `${item.cat1 ?? ""}${item.cat2 ?? ""}${item.cat3 ?? ""}`;
  if (cat.includes("A0202")) return "shopping"; // 쇼핑
  if (cat.includes("A0102")) return "nature";   // 자연
  if (cat.includes("A0201")) return "history";  // 역사
  if (cat.includes("A0203")) return "culture";  // 체험
  return "culture";
}

async function syncDistrict(districtId: number) {
  const sigungu = BUSAN_SIGUNGU.find((s) => s.id === districtId)!;
  console.log(`[${sigungu.name}] 한국관광공사 OpenAPI 호출 중...`);
  const items = await fetchBusanSpots(districtId);
  if (!Array.isArray(items)) {
    console.warn(`[${sigungu.name}] 응답이 배열이 아닙니다. 건너뜀.`);
    return 0;
  }

  const rows = items
    .filter((it) => it.mapx && it.mapy)
    .map((it) => ({
      district_id: districtId,
      name_ko: it.title,
      lat: parseFloat(it.mapy!),
      lng: parseFloat(it.mapx!),
      category: inferCategory(it),
      photo_url: it.firstimage || null,
      // 외부 식별자는 description 앞부분에 메타로 저장 (별도 컬럼 추가 시 그쪽으로)
      description: `[KTO contentid:${it.contentid}] ${it.addr1 ?? ""}`.trim(),
      tags: ["kto-api"] as string[],
    }));

  if (rows.length === 0) {
    console.log(`[${sigungu.name}] 가져온 스팟 없음.`);
    return 0;
  }

  // ON CONFLICT 처리는 (district_id, name_ko) 유니크 가정 — 운영 시 외부 식별자 유니크 인덱스 추가 권장
  const { error, count } = await supabase
    .from("spots")
    .upsert(rows as never, { onConflict: "district_id,name_ko", count: "exact" });
  if (error) {
    console.error(`[${sigungu.name}] upsert 오류: ${error.message}`);
    return 0;
  }
  console.log(`[${sigungu.name}] ${count ?? rows.length}건 동기화`);
  return rows.length;
}

async function tagPetFriendly() {
  console.log("[반려동물] 동반 가능 스팟 매칭 중...");
  const items = await fetchPetFriendlySpots();
  if (!Array.isArray(items)) return;
  for (const it of items) {
    await supabase.rpc("array_append_tag" as never, {
      p_name: it.title,
      p_tag: "반려동물동반",
    } as never);
  }
}

async function tagMedicalWellness() {
  console.log("[의료관광/웰니스] 매칭 중...");
  const items = await fetchMedicalTourSpots();
  if (!Array.isArray(items)) return;
  for (const it of items) {
    await supabase.rpc("array_append_tag" as never, {
      p_name: it.title,
      p_tag: "웰니스",
    } as never);
  }
}

async function main() {
  let total = 0;
  for (let id = 1; id <= 16; id++) {
    try {
      total += await syncDistrict(id);
    } catch (e) {
      console.error(`구역 ${id} 동기화 실패:`, e);
    }
  }
  console.log(`\n총 ${total}건의 스팟이 동기화되었습니다.`);

  // 부가 태그 보강
  try { await tagPetFriendly(); } catch (e) { console.warn("반려동물 태그 보강 실패:", e); }
  try { await tagMedicalWellness(); } catch (e) { console.warn("웰니스 태그 보강 실패:", e); }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
