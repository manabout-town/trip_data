# Busan Conquest — Phase 1 (인증·기반 구축)

부산 16개 구·군을 정복하는 차세대 교육·관광 모바일 서비스. 본 디렉터리는 **Phase 1: 회원가입/로그인** 산출물이다.

## 1. 빠른 시작

```bash
# 1) 의존성 설치
npm install

# 2) 환경변수 준비
cp .env.example .env.local
# Supabase 대시보드(또는 supabase start) 값 채우기:
#   NEXT_PUBLIC_SUPABASE_URL
#   NEXT_PUBLIC_SUPABASE_ANON_KEY
#   SUPABASE_SERVICE_ROLE_KEY  ← 서버 전용
#   NEXT_PUBLIC_SITE_URL       ← 기본 http://localhost:3000

# 3) 개발 서버 실행
npm run dev
```

브라우저에서 http://localhost:3000 → 비로그인 시 자동으로 `/login` 이동.

## 2. Supabase 설정

### 2.1 클라우드 사용
1. https://supabase.com → 새 프로젝트 생성
2. **SQL Editor**에서 `supabase/migrations/20260501000001_phase1_users_auth.sql` 실행
3. **Authentication → Providers**에서 사용할 OAuth 공급자(Kakao/Google/Apple) 활성화
4. **Authentication → URL Configuration → Redirect URLs**에 `http://localhost:3000/auth/callback` 추가

### 2.2 로컬 사용 (선택)
```bash
brew install supabase/tap/supabase   # 미설치 시
supabase start                        # Docker 필요
supabase db reset                     # 마이그레이션 적용
```

## 3. 디렉터리 구조

```
busan-conquest/
├── app/
│   ├── (app)/                  # 보호 라우트 그룹
│   │   ├── layout.tsx          # 비로그인 시 /login 가드
│   │   └── map/                # Phase 1 시연용 — Phase 3에서 교체
│   ├── auth/callback/          # OAuth · 매직링크 콜백
│   ├── login/                  # 로그인 페이지 + Server Actions
│   ├── signup/                 # 회원가입 페이지
│   ├── layout.tsx              # 루트 메타 + 글로벌 폰트
│   └── page.tsx                # 진입 — 로그인 여부에 따라 분기
├── components/
│   ├── auth/login-form.tsx     # v2 LoginScreen 1:1 포팅 (클라)
│   ├── ui/{button,input}.tsx   # v2 토큰 기반 디자인 시스템 시드
│   └── b-logo.tsx              # 상단 파란 격자 아이콘 SVG
├── lib/supabase/
│   ├── client.ts               # 브라우저용
│   ├── server.ts               # RSC / Server Action용
│   └── middleware.ts           # 세션 자동 갱신 + 라우트 가드
├── middleware.ts               # 모든 요청 진입점
├── supabase/
│   ├── config.toml
│   └── migrations/
│       └── 20260501000001_phase1_users_auth.sql
├── tailwind.config.ts          # v2 HTML 디자인 토큰
├── types/database.ts           # supabase gen types로 덮어씀
└── README.md
```

## 4. 인증 흐름

```
[비로그인]            [로그인 시도]                    [로그인 후]
   │                       │                              │
   ▼                       ▼                              ▼
 /login          email/password           ───►    /map  (보호 라우트)
   │             OAuth (Kakao/Google/Apple)              │
   │                       │                              │
   │                       ▼                              │
   │              /auth/callback?code=...                 │
   │                       │                              │
   └────── middleware ─────┴────── 세션 쿠키 갱신 ─────────┘
```

| 경로 | 보호 여부 | 비고 |
|---|---|---|
| `/` | – | 로그인 여부에 따라 `/login` 또는 `/map` 으로 redirect |
| `/login`, `/signup` | 비로그인 전용 | 로그인 상태면 `/map`으로 리다이렉트 |
| `/auth/callback` | 공개 | OAuth code → session 교환 |
| `/map`, `/wishlist`, `/community`, `/tier`, `/settings` | 로그인 필요 | `(app)` 그룹 + middleware 이중 가드 |

## 5. Phase 1 완료 기준 (Definition of Done)

- [ ] 이메일·비밀번호로 회원가입 → 자동 로그인 → `/map` 진입 성공
- [ ] OAuth(Kakao/Google/Apple 중 1종 이상)로 로그인 성공
- [ ] 로그아웃 시 세션 쿠키 삭제 + 보호 페이지 차단 확인
- [ ] `auth.users` INSERT 시 `public.users` 행이 자동 생성됨 (handle_new_user 트리거)
- [ ] RLS 정책 검증: 다른 사용자 row UPDATE 시 거부
- [ ] Lighthouse 접근성 점수 90점 이상 (LoginScreen)
- [ ] `npm run typecheck` · `npm run lint` 통과

## 6. 진행 상태

| Phase | 기간 | 상태 | 산출물 |
|---|---|---|---|
| **Phase 1** | D1~3 | ✅ 완료 | 인증·미들웨어·LoginScreen 포팅 |
| **Phase 2** | D4~5 | ✅ 완료 | districts(16) · spots(193) · check_ins · wishlists 마이그레이션 + 자동 트리거 + 4개 뷰 |
| **Phase 3** | D6~10 | ✅ 완료 | 7개 화면 v2 1:1 포팅 (Map·DistrictDetail·SpotDetail·Tier·Community·Wishlist·Settings) + BottomTab + 위시리스트·체크인 Server Action |
| **Phase 4** | D11~17 | ✅ 완료 | GPS 거리 검증(150m·정확도 100m), HMAC-SHA256 QR 토큰, /scan 카메라 페이지, /spots/[id]/qr 인쇄 페이지, 티어 승급·80% 정복 토스트 |
| **Phase 5** | D18~21 | ✅ 완료 | posts·post_likes·post_reports 마이그레이션, 게시글 작성/좋아요/신고 Server Action, 신고 3건 누적 자동 비공개, 약관 3종(이용·개인정보·위치정보) 페이지 |
| **명세 보강** | – | ✅ 완료 | 한국관광공사 OpenAPI 12종 클라이언트(`lib/tour-api.ts`), 16개 구·군 엠블럼·테마존·태그라인·정복 보너스, 여행 플랜(trip_plans), GPS 반경 50m 정정, UN공원·반려동물·웰니스·외국인친화·사계절 태그 보강 — [상세 매핑](docs/SPEC_MAPPING.md) |
| **Phase 6** | D22~25 | – | Vercel 배포 + 관공서 검수 패키지 |

### Phase 5 커뮤니티·법적 준수

| 객체 | 역할 |
|---|---|
| `posts` | 1~500자 본문 + 스팟 연결(선택) + 좋아요 카운트 + 자동 비공개 플래그 |
| `post_likes` | (user_id, post_id) 유니크, 토글 시 `sync_post_like_count` 트리거가 카운트 동기화 |
| `post_reports` | 신고 사유(spam/inappropriate/harassment/other) + 동일 사용자 중복 방지 + `maybe_auto_hide_post` 트리거(3건 이상 자동 비공개) |
| `post_with_meta_v` | 게시글 + 작성자 티어/색 + 스팟·구·군 정보 조인 (UI용) |
| `/legal/terms` | 서비스 이용약관 (10개 조항) |
| `/legal/privacy` | 개인정보 처리방침 — 처리 항목·목적·기간·위탁사·이용자 권리 |
| `/legal/location` | 위치정보 이용약관 — 위치정보보호법 제18조 기반 |
| 비로그인 접근 | middleware의 PUBLIC_PATHS에 `/legal` 추가 → 회원가입 동의 시 누구나 열람 가능 |

### Phase 4 체크인 보안

| 항목 | 정책 |
|---|---|
| GPS 반경 | 150m 이내(`CHECKIN_RADIUS_M`) |
| GPS 정확도 | ±100m 이하 (`MAX_GPS_ACCURACY_M`) |
| QR 토큰 포맷 | `bc1.<spotId>.<base64url(HMAC-SHA256)>` |
| QR 시크릿 | `QR_SIGNING_SECRET` env (16자 이상, 운영 전 교체) |
| QR 무효화 | 시크릿 교체 시 모든 QR 즉시 무효화 |
| 24h 쿨다운 | DB 트리거 `enforce_check_in_cooldown` (PG: P0001) |
| 티어 승급 | `recompute_user_progress` 트리거 자동 호출 |
| 80% 정복 | `district_progress_v.is_captured` 뷰에서 계산 |
| 토스트 알림 | 체크인·티어 승급·구역 정복 3종, 클라이언트 `pushToast()` |

### Phase 2 핵심 트리거·뷰

| 객체 | 역할 |
|---|---|
| `enforce_check_in_cooldown()` | 같은 스팟 24시간 재체크인 차단 |
| `recompute_user_progress(user_id)` | DISTINCT spot 수 → `users.total_spots`·`tier_id` 재계산 |
| `handle_check_in_after` 트리거 | 체크인 INSERT/DELETE 시 자동 재계산 |
| `district_progress_v` | 사용자×구역 진행률 + 80% 정복 여부 |
| `user_progress_v` | 사용자별 정복 구역·티어·다음 티어 거리 |
| `leaderboard_v` | 상위 100명 랭킹 |
| `spot_with_district_v` | 지도 화면용 스팟 + 구·군 조인 |

## 7. 보안 노트

- `SUPABASE_SERVICE_ROLE_KEY`는 절대 클라이언트 번들에 노출 금지 (`lib/supabase/server.ts#createAdminClient`만 사용)
- 모든 Server Action 입력은 Zod로 검증 후 Supabase 호출
- RLS 우회가 필요한 트리거(`handle_new_user`)는 `security definer` + `set search_path = public` 으로 안전화
- 위치정보 동의(`location_opt_in`)·마케팅 동의(`marketing_opt_in`)는 회원가입 시 명시적으로 수집 → 위치정보보호법 준수

---
관공서 제출 v1.0 · 부산 정복 프로젝트팀
