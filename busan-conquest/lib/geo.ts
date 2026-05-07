// Haversine 거리 계산 — 두 위경도 좌표 사이의 거리 (미터)
// 체크인 시 GPS 검증의 핵심: 사용자 위치와 스팟 좌표 사이 거리가 임계값 이내인지

const EARTH_RADIUS_M = 6_371_000;

const toRad = (deg: number) => (deg * Math.PI) / 180;

export function haversineDistanceM(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  return EARTH_RADIUS_M * c;
}

// 체크인 허용 반경 (미터) — 명세 요구: 50m 반경 진입 시 점령 버튼 활성화
//   ※ 실제 운영 중 해변·공원 등 넓은 스팟은 외부 boundary_polygon 기반으로 별도 처리 가능
export const CHECKIN_RADIUS_M = 50;

// GPS 정확도(accuracy)가 너무 낮으면(=수치가 큼) 거부
// — 50m 반경 검증의 신뢰도를 위해 ±50m 이내만 허용
export const MAX_GPS_ACCURACY_M = 50;
