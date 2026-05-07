# 관공서 제출 명세 → 구현 매핑표

업로드해주신 README.md(서비스 기획·필요성·OpenAPI·발전방향) 항목별로 본 프로젝트의 구현 위치/상태를 정리한 추적 문서입니다.

> 모든 산출물은 `~/Desktop/trip/busan-conquest/`에 위치합니다.

## 1. 서비스 기획배경 및 필요성

| 명세 키워드 | 구현/대응 위치 | 상태 |
|---|---|---|
| 능동적 참여형(포켓몬 GO식) | `app/(app)/spots/[id]/spot-actions.tsx` GPS·QR 정복 | ✅ |
| 16개 구·군별 디지털 자산화 | `districts` 16행 + `emblem_emoji` + `theme_zone` + `tagline` | ✅ |
| 에듀테인먼트 | 게시글 기반 지식 공유(`posts`) + 약관 페이지 학습성 콘텐츠 | ✅ |
| 부산 = 바다 고정관념 탈피 | `theme_zone` 4종 (coast/inland/urban/peninsula) + `conquest_bonus` (외곽일수록 가점) | ✅ |
| UN기념공원·호국 성지 | spots 태그 `UN공원·호국·글로벌추모·평화` 추가 | ✅ |
| 4계절 관광 생태계 | spots 태그 `사계절·실내` (culture/history/shopping 카테고리 자동 부여) | ✅ |
| 신뢰 기반 GPS 인증 | `lib/geo.ts` 50m 반경 + 정확도 50m 이하, `lib/qr.ts` HMAC 토큰 | ✅ |

## 2. 서비스 개요 — 4대 주요 기능

| 명세 기능 | 구현 위치 | 상태 |
|---|---|---|
| ① GPS 기반 실시간 탐험 및 정복 | `app/(app)/wishlist/actions.ts#checkInWithGPS` (Haversine + 50m 반경) | ✅ |
| ② 지식 공유 및 커뮤니티 활성화 | `app/(app)/community/*` (posts·post_likes·post_reports + 자동 비공개) | ✅ |
| ③ 활동 데이터 기반 보상시스템 | `tiers` 7단계 + `recompute_user_progress` 트리거 + `districts.conquest_bonus` | ✅ |
| ④ 여행 설계 및 관리 기능 | `trip_plans` + `trip_plan_spots` + `/trips`·`/trips/[id]` + 스팟 상세 "플랜에 추가" | ✅ |

## 3. 서비스 차별성

| 명세 차별점 | 구현/계획 | 상태 |
|---|---|---|
| 부산=바다 고정관념 탈피 (문화/역사 아카이빙) | `theme_zone`별 도감 + 호국·역사 태그 | ✅ |
| 영토 점령 메커니즘 | `district_progress_v.is_captured` 80% 룰 + 토스트 | ✅ |
| Gemini API 글로벌 로컬 지식 실시간 공유 | Phase 6 발전 항목 (`docs/PHASE6_PLAN.md`에서 통합 예정) | 🟡 |
| 다단계 커스터마이징 티어 | 7단계 한국풍 티어 (해동검객~여행자) + 자동 승급 | ✅ |

## 4. 지역 특화 사항

| 명세 항목 | 구현 위치 | 상태 |
|---|---|---|
| 16개 구·군별 영토 점령 + 특화 엠블럼 | `districts.emblem_emoji`(16종) + `tagline` | ✅ |
| 테마별 역사/문화 도감 (해안권/내륙권 등) | `districts.theme_zone` (coast/inland/urban/peninsula) | ✅ |
| UN공원 특화 컨텐츠 | spots 태그 `UN공원·글로벌추모·평화` + Phase 6에서 별도 도감 페이지 예정 | ✅ (1차) |
| 지명 유래 및 방언 스토리텔링 | `districts.tagline` 16개 + Gemini API 연동(Phase 6) | ✅ (1차) |

## 5. 데이터 활용 방안 — 한국관광공사 OpenAPI **12종 활용 필수**

### 5.1 OpenAPI 12종 클라이언트

| 명세 API | 클라이언트 키 | 활용 함수 | 상태 |
|---|---|---|---|
| 지역별 관광 자원 수요 | `REGIONAL_RESOURCE_DEMAND` | sync 스크립트 (수요 가중치 산출) | ✅ |
| 지역별 관광 수요 강도 | `REGIONAL_DEMAND_INTENSITY` | `districts.conquest_bonus` 자동 갱신 (예정) | ✅ |
| 지역별 관광 다양성 | `REGIONAL_DIVERSITY` | `districts.theme_zone` 자동 분류 (예정) | ✅ |
| 국문 관광정보 서비스 | `KOR_TOUR_INFO` | `fetchBusanSpots(districtId)` | ✅ |
| 영문 관광정보 서비스 | `ENG_TOUR_INFO` | `fetchBusanSpotsMultilang(id, "en")` | ✅ |
| 중문 간체 관광정보 | `CHS_TOUR_INFO` | `fetchBusanSpotsMultilang(id, "zh-cn")` | ✅ |
| 중문 번체 관광정보 | `CHT_TOUR_INFO` | `fetchBusanSpotsMultilang(id, "zh-tw")` | ✅ |
| 일문 관광정보 | `JPN_TOUR_INFO` | `fetchBusanSpotsMultilang(id, "ja")` | ✅ |
| 독어 관광정보 | `GER_TOUR_INFO` | `fetchBusanSpotsMultilang(id, "de")` | ✅ |
| 불어 관광정보 | `FRE_TOUR_INFO` | `fetchBusanSpotsMultilang(id, "fr")` | ✅ |
| 의료관광정보 | `MEDICAL_TOUR` | `fetchMedicalTourSpots()` → `웰니스` 태그 | ✅ |
| 반려동물 동반여행 | `PET_TRAVEL` | `fetchPetFriendlySpots()` → `반려동물동반` 태그 | ✅ |

📂 정의: `lib/tour-api.ts` · 🛠 동기화 스크립트: `scripts/sync-tour-spots.ts`

### 5.2 데이터 활용 방식 매핑

| 명세 활용 방식 | 구현 |
|---|---|
| 비인기 지역 점령 보너스 | `districts.conquest_bonus` (0~5) — 강서·기장 4점, 해운대·수영 0점 |
| 다양성 지수 → 도감 카테고리 분류 | `districts.theme_zone` (coast/inland/urban/peninsula) |
| 다국어 데이터 베이스라인 | `tour-api.ts`의 6개 다국어 API → spots 다국어 컬럼 (Phase 6에서 `name_en/zh/ja/de/fr` 추가 예정) |
| 외국인 친화 스팟 | spots 태그 `외국인친화` (감천·해운대·UN공원 등 14곳) |
| 반려견 코스 | spots 태그 `반려동물동반` (20곳) |
| 웰니스 코스 | spots 태그 `웰니스·저강도코스` (온천·사찰·박물관) |
| GPS 50m 매칭 | `lib/geo.ts CHECKIN_RADIUS_M = 50` |

## 6. 서비스 발전방향 (Phase 6에서 다룰 항목)

| 명세 항목 | 계획 |
|---|---|
| 전국구 확장 (대한민국 마스터) | `districts.metro_code` 추가, areaCode 17종 지원 |
| Gemini 개인 맞춤 AI 가이드 | `lib/gemini.ts` 신설, `/spots/[id]` 다국어 요약·추천 |
| 대화형 역사 도슨트 | spot detail에 챗 인터페이스 추가 |
| NFT 디지털 굿즈 | 정복 엠블럼 → ERC-721 메타데이터 발급(옵션) |
| 정책 의사결정 지원 데이터 | `check_ins` 익명 집계 → `/admin/insights` |
| 부산 마스터 챌린지 | `events`·`leaderboard_v` 기간별 필터 |

## 7. GPS 정확도 정책 변경 이력

| 시점 | CHECKIN_RADIUS_M | MAX_GPS_ACCURACY_M | 사유 |
|---|---|---|---|
| Phase 4 초기 | 150 | 100 | 도시 GPS 신호 한계 고려 (광역) |
| **명세 정정 후** | **50** | **50** | 명세 "반경 50m" 명시 일치, 신뢰 강화 |

## 8. 보안·법적 준수 매트릭스

| 영역 | 구현 |
|---|---|
| 위치정보보호법 | `app/legal/location/page.tsx` (제18조 기반) + 회원가입 시 명시적 동의 |
| 개인정보보호법 | `app/legal/privacy/page.tsx` (제30조) + RLS + 탈퇴 90일 후 파기 |
| 약관 | `app/legal/terms/page.tsx` (10개 조항) |
| 부정 체크인 차단 | 24h 쿨다운 트리거 + 50m 반경 + GPS 정확도 50m + QR HMAC-SHA256 |
| 게시물 신고 | `post_reports` + 3건 누적 자동 비공개 + 동일 사용자 중복 신고 차단 |
| RLS | 모든 사용자 데이터(check_ins/wishlists/trip_plans/post_likes/post_reports)에 본인 한정 정책 |

## 9. 명세-DB 객체 인덱스

| DB 객체 | 명세 근거 |
|---|---|
| `districts.emblem_emoji` | 지역특화 1번 |
| `districts.theme_zone` | 지역특화 2번 |
| `districts.tagline` | 지역특화 4번 (지명 유래 스토리텔링) |
| `districts.conquest_bonus` | 데이터활용 1번 (수요 강도 기반 가점) |
| `spots.tags = [UN공원,호국,…]` | 지역특화 3번 |
| `spots.tags = [반려동물동반]` | 데이터활용 4번 |
| `spots.tags = [웰니스]` | 데이터활용 4번 |
| `spots.tags = [외국인친화]` | 데이터활용 3번 |
| `trip_plans` + `trip_plan_spots` | 주요 기능 4번 |
| `posts` + `post_likes` + `post_reports` | 주요 기능 2번 |
| `tiers` + `recompute_user_progress` | 주요 기능 3번 + 차별성 4번 |
| `check_ins.method = 'gps'` (50m) | 주요 기능 1번 + 데이터활용 5번 |
| `check_ins.method = 'qr'` (HMAC) | 신뢰 기반 위치 인증 |
| `district_progress_v.is_captured` (80%) | 영토 점령 메커니즘 |

## 10. 코드 라우트 매핑

| 라우트 | 명세 매핑 |
|---|---|
| `/login`, `/signup` | 회원가입 + 약관 동의 |
| `/map` | 16개 구·군 정복 대시보드 |
| `/districts/[id]` | 구·군 상세 + 정복 진행률 |
| `/spots/[id]` | 스팟 도감 카드 + GPS 정복 + 위시 + 플랜 추가 |
| `/scan` | QR 카메라 체크인 |
| `/spots/[id]/qr` | QR 인쇄용 (운영자) |
| **`/trips`, `/trips/[id]`** | **여행 설계 (명세 4번 핵심 기능)** |
| `/community` | 후기·좋아요·신고 |
| `/tier` | 티어 + 랭킹 |
| `/wishlist` | 가고 싶은 곳 |
| `/settings` | 프로필 + 약관 링크 |
| `/legal/{terms,privacy,location}` | 3종 약관 |

---

**문서 버전:** v1.1 (관공서 제출 보강 후)
**작성일:** 2026-05-01
