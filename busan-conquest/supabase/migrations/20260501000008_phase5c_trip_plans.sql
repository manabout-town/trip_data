-- ════════════════════════════════════════════════════════════════════
-- 명세 4번 핵심 기능: 여행 설계 및 관리 (trip_plans)
--   · 사용자가 N개 스팟을 묶어 코스로 저장
--   · 시작/종료일, 메모, 공개 여부
--   · trip_plan_spots — 코스 안의 스팟 순서
-- ════════════════════════════════════════════════════════════════════

create table if not exists public.trip_plans (
  id          bigserial primary key,
  user_id     uuid not null references public.users(id) on delete cascade,
  title       text not null check (length(btrim(title)) between 1 and 60),
  description text check (length(description) <= 500),
  starts_on   date,
  ends_on     date,
  is_public   boolean not null default false,
  cover_color text not null default '#3478F6',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (ends_on is null or starts_on is null or ends_on >= starts_on)
);
comment on table public.trip_plans is '사용자가 만든 여행 코스(부산 정복 플랜)';

create index if not exists trip_plans_user_idx on public.trip_plans (user_id, created_at desc);

drop trigger if exists trg_trip_plans_updated_at on public.trip_plans;
create trigger trg_trip_plans_updated_at
  before update on public.trip_plans
  for each row execute function public.set_updated_at();

create table if not exists public.trip_plan_spots (
  id           bigserial primary key,
  trip_plan_id bigint not null references public.trip_plans(id) on delete cascade,
  spot_id      bigint not null references public.spots(id) on delete cascade,
  position     integer not null default 0,
  visit_note   text,
  created_at   timestamptz not null default now(),
  unique (trip_plan_id, spot_id)
);
create index if not exists trip_plan_spots_plan_idx on public.trip_plan_spots (trip_plan_id, position);

-- ────────────────────────────────────────
-- 조회 뷰 — 플랜 + 스팟 수 + 진행률(체크인 기준)
-- ────────────────────────────────────────
create or replace view public.trip_plan_progress_v as
select
  tp.id, tp.user_id, tp.title, tp.description,
  tp.starts_on, tp.ends_on, tp.is_public, tp.cover_color, tp.created_at,
  count(distinct tps.spot_id)        as spot_count,
  count(distinct ci.spot_id)         as visited_count,
  case when count(distinct tps.spot_id) = 0 then 0
       else round(100.0 * count(distinct ci.spot_id) / count(distinct tps.spot_id), 1)
  end                                as progress_pct
from public.trip_plans tp
left join public.trip_plan_spots tps on tps.trip_plan_id = tp.id
left join public.check_ins ci
       on ci.user_id = tp.user_id and ci.spot_id = tps.spot_id
group by tp.id;

comment on view public.trip_plan_progress_v is '여행 플랜 + 정복 진행률 요약';

-- ────────────────────────────────────────
-- RLS — 본인 플랜 + 공개 플랜
-- ────────────────────────────────────────
alter table public.trip_plans      enable row level security;
alter table public.trip_plan_spots enable row level security;

drop policy if exists "trip_plans_select" on public.trip_plans;
create policy "trip_plans_select" on public.trip_plans for select
  using (auth.uid() = user_id or is_public = true);

drop policy if exists "trip_plans_insert_self" on public.trip_plans;
create policy "trip_plans_insert_self" on public.trip_plans for insert
  with check (auth.uid() = user_id);

drop policy if exists "trip_plans_update_self" on public.trip_plans;
create policy "trip_plans_update_self" on public.trip_plans for update
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "trip_plans_delete_self" on public.trip_plans;
create policy "trip_plans_delete_self" on public.trip_plans for delete
  using (auth.uid() = user_id);

-- 코스 내 스팟: 플랜 소유자만 SELECT/INSERT/DELETE
drop policy if exists "trip_plan_spots_select" on public.trip_plan_spots;
create policy "trip_plan_spots_select" on public.trip_plan_spots for select
  using (exists (
    select 1 from public.trip_plans p
     where p.id = trip_plan_id and (p.user_id = auth.uid() or p.is_public = true)
  ));

drop policy if exists "trip_plan_spots_insert" on public.trip_plan_spots;
create policy "trip_plan_spots_insert" on public.trip_plan_spots for insert
  with check (exists (
    select 1 from public.trip_plans p
     where p.id = trip_plan_id and p.user_id = auth.uid()
  ));

drop policy if exists "trip_plan_spots_delete" on public.trip_plan_spots;
create policy "trip_plan_spots_delete" on public.trip_plan_spots for delete
  using (exists (
    select 1 from public.trip_plans p
     where p.id = trip_plan_id and p.user_id = auth.uid()
  ));
