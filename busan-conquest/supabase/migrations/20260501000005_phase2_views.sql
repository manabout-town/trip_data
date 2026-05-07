-- ════════════════════════════════════════════════════════════════════
-- Phase 2.4 — 뷰
--   · district_progress_v : 사용자×구역별 진행률 + 80% 정복 여부
--   · user_progress_v     : 사용자별 정복 구역 수, 총 스팟 수, 티어
--   · leaderboard_v       : 랭킹 상위 사용자
--   · spot_with_district_v: 스팟 + 구·군 정보 조인 (지도 표시용)
--
-- 모든 뷰는 security invoker(기본) — 호출자의 RLS를 그대로 적용받는다.
-- ════════════════════════════════════════════════════════════════════

-- ────────────────────────────────────────
-- 1. district_progress_v
--    user × district 별 (방문 스팟 수, 총 스팟 수, 정복 여부)
-- ────────────────────────────────────────
create or replace view public.district_progress_v as
with visited as (
  select
    c.user_id,
    s.district_id,
    count(distinct c.spot_id) as visited_count
  from public.check_ins c
  join public.spots s on s.id = c.spot_id
  group by c.user_id, s.district_id
)
select
  u.id            as user_id,
  d.id            as district_id,
  d.name_ko       as district_name,
  d.color_hex,
  d.total_spots,
  coalesce(v.visited_count, 0) as visited_count,
  case
    when d.total_spots = 0 then 0
    else round(100.0 * coalesce(v.visited_count, 0) / d.total_spots, 1)
  end as progress_pct,
  -- 80% 이상 방문 시 정복
  (coalesce(v.visited_count, 0) >= ceil(d.total_spots * 0.8)) as is_captured
from public.users u
cross join public.districts d
left join visited v
  on v.user_id = u.id and v.district_id = d.id;

comment on view public.district_progress_v is
  '사용자 × 구역 진행률. 80% 이상 방문 시 정복으로 표시.';

-- ────────────────────────────────────────
-- 2. user_progress_v — 사용자 단일 행
-- ────────────────────────────────────────
create or replace view public.user_progress_v as
select
  u.id           as user_id,
  u.nickname,
  u.email,
  u.tier_id,
  t.name_ko      as tier_name_ko,
  t.name_en      as tier_name_en,
  t.icon         as tier_icon,
  t.color        as tier_color,
  u.total_spots,
  -- 정복한 구역 수
  (select count(*) from public.district_progress_v dp
    where dp.user_id = u.id and dp.is_captured) as captured_districts,
  -- 다음 티어 정보 (가장 가까운 상위 티어)
  (select t2.id from public.tiers t2 where t2.min_spots > u.total_spots order by t2.min_spots asc limit 1) as next_tier_id,
  (select t2.min_spots from public.tiers t2 where t2.min_spots > u.total_spots order by t2.min_spots asc limit 1) as next_tier_min_spots
from public.users u
left join public.tiers t on t.id = u.tier_id;

comment on view public.user_progress_v is
  '사용자별 진행 요약 — 정복 구역, 다음 티어 거리.';

-- ────────────────────────────────────────
-- 3. leaderboard_v — 상위 100명
--    공개 랭킹: nickname, total_spots, captured_districts, tier
-- ────────────────────────────────────────
create or replace view public.leaderboard_v as
select
  row_number() over (order by total_spots desc, captured_districts desc, user_id) as rank,
  user_id,
  nickname,
  total_spots,
  captured_districts,
  tier_id,
  tier_name_ko,
  tier_icon,
  tier_color
from public.user_progress_v
order by total_spots desc, captured_districts desc
limit 100;

comment on view public.leaderboard_v is '랭킹 상위 100명.';

-- ────────────────────────────────────────
-- 4. spot_with_district_v — 지도 화면용 join 뷰
-- ────────────────────────────────────────
create or replace view public.spot_with_district_v as
select
  s.id,
  s.name_ko,
  s.name_en,
  s.description,
  s.category,
  s.tags,
  s.lat,
  s.lng,
  s.rating,
  s.review_count,
  s.photo_url,
  s.is_active,
  d.id        as district_id,
  d.name_ko   as district_name,
  d.color_hex as district_color
from public.spots s
join public.districts d on d.id = s.district_id
where s.is_active = true;

comment on view public.spot_with_district_v is '지도 표시용 — spots + districts 조인.';
