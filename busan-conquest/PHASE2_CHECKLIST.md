# Phase 2 검수 체크리스트 — 데이터·DB 설계

## A. 마이그레이션 적용 순서
다음 5개 SQL을 **번호 순서**로 SQL Editor 또는 `supabase db reset`으로 실행한다.

1. `20260501000001_phase1_users_auth.sql` — Phase 1 (이미 적용됨)
2. `20260501000002_phase2_districts.sql` — 16개 구·군 시드
3. `20260501000003_phase2_spots.sql` — 193개 관광 스팟 시드
4. `20260501000004_phase2_checkins_wishlists.sql` — 체크인·위시리스트·트리거
5. `20260501000005_phase2_views.sql` — 진행률·랭킹 뷰 4개

## B. 데이터 검증 (SQL Editor)

### B-1. 시드 카운트 확인
```sql
select 'tiers'      as tbl, count(*) from public.tiers      union all
select 'districts',         count(*) from public.districts  union all
select 'spots',             count(*) from public.spots;
```
기대값: `tiers=7`, `districts=16`, `spots=193`

### B-2. 구·군별 스팟 분포 (v2 프로토타입과 일치 확인)
```sql
select d.id, d.name_ko, d.total_spots
from public.districts d
order by d.id;
```
기대값: 중구 12 · 서구 9 · 동구 11 · 영도구 14 · 부산진구 16 · 동래구 13 · 남구 15 · 북구 10 · 해운대구 18 · 사하구 11 · 금정구 12 · 강서구 8 · 연제구 9 · 수영구 10 · 사상구 11 · 기장군 14

## C. 비즈니스 룰 검증

### C-1. 24시간 쿨다운
회원가입 후 본인 user_id로 다음 SQL을 실행:
```sql
-- 1차 체크인 — 성공해야 함
insert into public.check_ins (user_id, spot_id, method)
values (auth.uid(), 1, 'gps');

-- 2차 체크인 — 같은 spot_id, 즉시 → 예외 발생해야 함
insert into public.check_ins (user_id, spot_id, method)
values (auth.uid(), 1, 'gps');
-- ERROR: 이 스팟은 24시간 후에 다시 체크인할 수 있습니다.
```

### C-2. total_spots · tier_id 자동 갱신
```sql
-- 체크인 후 users 행 확인
select id, total_spots, tier_id from public.users where id = auth.uid();
-- check_ins 1건 → total_spots = 1, tier_id = 7 (여행자)
```

### C-3. 80% 정복 룰 (district_progress_v)
```sql
select district_id, district_name, visited_count, total_spots, progress_pct, is_captured
from public.district_progress_v
where user_id = auth.uid()
order by district_id;
```

## D. RLS 검증

| 시나리오 | 기대 결과 |
|---|---|
| 비로그인 상태에서 `check_ins` SELECT | 0행 (RLS로 차단) |
| 다른 사용자 행 UPDATE 시도 | 0행 영향 (RLS로 차단) |
| `districts`/`spots` SELECT (anon) | 모두 표시 (공개) |
| `tiers` SELECT (anon) | 7행 표시 (공개) |
| 본인 `check_ins` INSERT | 성공 |

## E. 뷰 동작 확인
```sql
-- 자신의 진행 요약 1행
select * from public.user_progress_v where user_id = auth.uid();

-- 랭킹 상위 10명
select * from public.leaderboard_v limit 10;

-- 지도 표시용 — 1개 구의 스팟만
select id, name_ko, lat, lng, district_color
from public.spot_with_district_v
where district_id = 9; -- 해운대구
```

## F. 코드 측 검증
```bash
npm run typecheck   # types/database.ts에 신규 4 테이블 + 4 뷰 반영 → 통과
```

## G. 다음 Phase 진입 조건
- [ ] B/C/D/E 모두 PASS
- [ ] `select count(distinct district_id) from public.spots` = 16
- [ ] `users.total_spots` 합계 ≥ 0 이며 `recompute_user_progress()` 수동 호출 시 일관됨
