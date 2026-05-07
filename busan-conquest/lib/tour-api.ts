// 한국관광공사 OpenAPI 클라이언트
// 명세 요구: 12종 API 활용
// 공식 문서: https://api.visitkorea.or.kr / data.go.kr
//
// 환경변수 TOUR_API_KEY 에 서비스키(URL-encoded)를 등록한다.
// (관공서 제출 시 한국관광공사 OpenAPI 신청 → 발급된 일반 인증키 사용)
import "server-only";

// ─────────────────────────────────────────────
// 명세에서 요구한 12종 API 정의
// ─────────────────────────────────────────────
export const TOUR_APIS = {
  // 통계·수요
  REGIONAL_RESOURCE_DEMAND: {
    name: "지역별 관광 자원 수요",
    endpoint: "https://apis.data.go.kr/B551011/TarRlteTarService1",
    purpose: "비인기 구·군에 점령 보너스 점수 부여 (수요가 적은 지역)",
  },
  REGIONAL_DEMAND_INTENSITY: {
    name: "지역별 관광 수요 강도",
    endpoint: "https://apis.data.go.kr/B551011/TarRlteTarService1/areaBasedList1",
    purpose: "수요 강도가 낮은 지역 → 더 높은 티어 포인트 보상",
  },
  REGIONAL_DIVERSITY: {
    name: "지역별 관광 다양성",
    endpoint: "https://apis.data.go.kr/B551011/TarRlteTarService1/diversityIndex",
    purpose: "다양성 지수 높은 구 → '복합 탐험 지역' 분류",
  },
  // 다국어 관광 정보
  KOR_TOUR_INFO: {
    name: "국문 관광정보 서비스",
    endpoint: "https://apis.data.go.kr/B551011/KorService2",
    purpose: "스팟 마스터 데이터·이미지·소개·좌표 베이스라인",
  },
  ENG_TOUR_INFO: {
    name: "영문 관광정보 서비스",
    endpoint: "https://apis.data.go.kr/B551011/EngService2",
    purpose: "외국인 사용자(EN) 도감 콘텐츠",
  },
  CHS_TOUR_INFO: {
    name: "중문 간체 관광정보 서비스",
    endpoint: "https://apis.data.go.kr/B551011/ChsService2",
    purpose: "외국인 사용자(中-簡) 도감 콘텐츠",
  },
  CHT_TOUR_INFO: {
    name: "중문 번체 관광정보 서비스",
    endpoint: "https://apis.data.go.kr/B551011/ChtService2",
    purpose: "외국인 사용자(中-繁) 도감 콘텐츠",
  },
  JPN_TOUR_INFO: {
    name: "일문 관광정보 서비스",
    endpoint: "https://apis.data.go.kr/B551011/JpnService2",
    purpose: "외국인 사용자(JP) 도감 콘텐츠",
  },
  GER_TOUR_INFO: {
    name: "독어 관광정보 서비스",
    endpoint: "https://apis.data.go.kr/B551011/GerService2",
    purpose: "외국인 사용자(DE) 도감 콘텐츠",
  },
  FRE_TOUR_INFO: {
    name: "불어 관광정보 서비스",
    endpoint: "https://apis.data.go.kr/B551011/FreService2",
    purpose: "외국인 사용자(FR) 도감 콘텐츠",
  },
  // 특화 코스
  MEDICAL_TOUR: {
    name: "의료관광정보",
    endpoint: "https://apis.data.go.kr/B551011/MctService2",
    purpose: "웰니스/의료 외국인 관광객 저강도 코스 설계",
  },
  PET_TRAVEL: {
    name: "반려동물 동반여행 서비스",
    endpoint: "https://apis.data.go.kr/B551011/KorPetTourService",
    purpose: "반려견과 함께하는 부산 정복 코스 생성",
  },
} as const;

export type TourApiKey = keyof typeof TOUR_APIS;

// ─────────────────────────────────────────────
// 공통 호출 래퍼
// ─────────────────────────────────────────────
const BUSAN_AREA_CODE = 6; // 한국관광공사 areaCode 기준 부산광역시
const DEFAULT_NUM_OF_ROWS = 50;

type FetchParams = {
  endpoint: string;
  path?: string;
  query?: Record<string, string | number | undefined>;
  signal?: AbortSignal;
};

function getServiceKey(): string {
  const k = process.env.TOUR_API_KEY;
  if (!k) {
    throw new Error(
      "TOUR_API_KEY 환경변수가 비어 있습니다. 한국관광공사 데이터포털(data.go.kr)에서 서비스키를 발급받아 등록해 주세요.",
    );
  }
  return k;
}

async function callTourApi<T = unknown>({
  endpoint,
  path,
  query = {},
  signal,
}: FetchParams): Promise<T> {
  const url = new URL(`${endpoint}${path ? `/${path}` : ""}`);
  url.searchParams.set("serviceKey", getServiceKey());
  url.searchParams.set("MobileOS", "ETC");
  url.searchParams.set("MobileApp", "BusanConquest");
  url.searchParams.set("_type", "json");
  url.searchParams.set("numOfRows", String(query.numOfRows ?? DEFAULT_NUM_OF_ROWS));
  url.searchParams.set("pageNo", String(query.pageNo ?? 1));
  for (const [k, v] of Object.entries(query)) {
    if (k === "numOfRows" || k === "pageNo") continue;
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  }

  const res = await fetch(url, {
    signal,
    next: { revalidate: 60 * 60 * 24 }, // 24시간 캐싱
  });
  if (!res.ok) {
    throw new Error(`Tour API ${endpoint} → HTTP ${res.status}`);
  }
  const json = (await res.json()) as { response?: { body?: { items?: { item: T[] } } } };
  // 응답 형태가 일관되지 않으므로 item 배열을 안전하게 추출
  const items = json?.response?.body?.items?.item;
  return (items ?? json) as T;
}

// ─────────────────────────────────────────────
// 자주 쓰는 헬퍼들
// ─────────────────────────────────────────────

// 부산광역시의 시군구 목록 (한국관광공사 sigunguCode 매핑)
// 명세 16개 구·군 + 한국관광공사 코드 매핑
export const BUSAN_SIGUNGU = [
  { id: 1,  name: "중구",       sigunguCode: 4 },
  { id: 2,  name: "서구",       sigunguCode: 16 },
  { id: 3,  name: "동구",       sigunguCode: 8 },
  { id: 4,  name: "영도구",     sigunguCode: 18 },
  { id: 5,  name: "부산진구",   sigunguCode: 12 },
  { id: 6,  name: "동래구",     sigunguCode: 7 },
  { id: 7,  name: "남구",       sigunguCode: 5 },
  { id: 8,  name: "북구",       sigunguCode: 11 },
  { id: 9,  name: "해운대구",   sigunguCode: 17 },
  { id: 10, name: "사하구",     sigunguCode: 14 },
  { id: 11, name: "금정구",     sigunguCode: 3 },
  { id: 12, name: "강서구",     sigunguCode: 1 },
  { id: 13, name: "연제구",     sigunguCode: 19 },
  { id: 14, name: "수영구",     sigunguCode: 13 },
  { id: 15, name: "사상구",     sigunguCode: 15 },
  { id: 16, name: "기장군",     sigunguCode: 2 },
] as const;

// 한국관광공사 KorService2 areaBasedList — 부산 특정 구의 관광지 목록
export type KorTourItem = {
  contentid: string;
  title: string;
  addr1?: string;
  mapx?: string; // 경도
  mapy?: string; // 위도
  firstimage?: string;
  cat1?: string;
  cat2?: string;
  cat3?: string;
  contenttypeid?: string;
};

export async function fetchBusanSpots(districtId: number): Promise<KorTourItem[]> {
  const sigungu = BUSAN_SIGUNGU.find((s) => s.id === districtId);
  if (!sigungu) throw new Error(`알 수 없는 districtId: ${districtId}`);

  return await callTourApi<KorTourItem[]>({
    endpoint: TOUR_APIS.KOR_TOUR_INFO.endpoint,
    path: "areaBasedList2",
    query: {
      areaCode: BUSAN_AREA_CODE,
      sigunguCode: sigungu.sigunguCode,
      contentTypeId: 12, // 관광지
      numOfRows: 100,
    },
  });
}

// 다국어 — 다른 언어 KorService → EngService 등으로만 변경
export async function fetchBusanSpotsMultilang(
  districtId: number,
  lang: "en" | "zh-cn" | "zh-tw" | "ja" | "de" | "fr",
): Promise<KorTourItem[]> {
  const sigungu = BUSAN_SIGUNGU.find((s) => s.id === districtId);
  if (!sigungu) throw new Error(`알 수 없는 districtId: ${districtId}`);
  const endpoint =
    lang === "en" ? TOUR_APIS.ENG_TOUR_INFO.endpoint
    : lang === "zh-cn" ? TOUR_APIS.CHS_TOUR_INFO.endpoint
    : lang === "zh-tw" ? TOUR_APIS.CHT_TOUR_INFO.endpoint
    : lang === "ja" ? TOUR_APIS.JPN_TOUR_INFO.endpoint
    : lang === "de" ? TOUR_APIS.GER_TOUR_INFO.endpoint
    : TOUR_APIS.FRE_TOUR_INFO.endpoint;

  return await callTourApi<KorTourItem[]>({
    endpoint,
    path: "areaBasedList2",
    query: {
      areaCode: BUSAN_AREA_CODE,
      sigunguCode: sigungu.sigunguCode,
      contentTypeId: 12,
      numOfRows: 100,
    },
  });
}

// 반려동물 동반 가능 스팟
export async function fetchPetFriendlySpots(): Promise<KorTourItem[]> {
  return await callTourApi<KorTourItem[]>({
    endpoint: TOUR_APIS.PET_TRAVEL.endpoint,
    path: "areaBasedList",
    query: { areaCode: BUSAN_AREA_CODE, numOfRows: 100 },
  });
}

// 의료관광 정보
export async function fetchMedicalTourSpots(): Promise<KorTourItem[]> {
  return await callTourApi<KorTourItem[]>({
    endpoint: TOUR_APIS.MEDICAL_TOUR.endpoint,
    path: "areaBasedList2",
    query: { areaCode: BUSAN_AREA_CODE, numOfRows: 50 },
  });
}
