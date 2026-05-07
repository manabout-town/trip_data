-- ════════════════════════════════════════════════════════════════════
-- Phase 2.3 — check_ins · wishlists + 자동 트리거
--   · 24시간 쿨다운 (같은 스팟 재체크인 차단)
--   · users.total_spots 자동 갱신
--   · users.tier_id 자동 승급 (tiers.min_spots 기준)
--   · district 80% 정복 룰은 view에서 계산 (000005)
-- ════════════════════════════════════════════════════════════════════

-- ────────────────────────────────────────
-- 1. check_ins
-- ────────────────────────────────────────
do $$ begin
  create type checkin_method as enum ('gps', 'qr', 'manual');
exception when duplicate_object then null;
end $$;

create table if not exists public.check_ins (
  id          bigserial primary key,
  user_id     uuid not null references public.users(id) on delete cascade,
  spot_id     bigint not null references public.spots(id) on delete cascade,
  method      checkin_method not null default 'gps',
  -- 인증 시 위치 좌표 (GPS 거리 검증 로그)
  user_lat    numeric(9,6),
  user_lng    numeric(9,6),
  distance_m  integer,
  photo_url   text,
  note        text,
  checked_at  timestamptz not null default now()
);

comment on table public.check_ins is '체크인 이벤트 로그 (GPS/QR 인증)';

create index if not exists check_ins_user_spot_idx on public.check_ins (user_id, spot_id, checked_at desc);
create index if not exists check_ins_spot_idx     on public.check_ins (spot_id);
create index if not exists check_ins_user_time_idx on public.check_ins (user_id, checked_at desc);

-- ────────────────────────────────────────
-- 2. 24시간 쿨다운 강제 — INSERT 시 트리거
-- ────────────────────────────────────────
create or replace function public.enforce_check_in_cooldown()
returns trigger
language plpgsql
as $$
declare
  v_last timestamptz;
begin
  select max(checked_at) into v_last
  from public.check_ins
  where user_id = new.user_id
    and spot_id = new.spot_id;

  if v_last is not null and v_last > now() - interval '24 hours' then
    raise exception '이 스팟은 24시간 후에 다시 체크인할 수 있습니다.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_check_in_cooldown on public.check_ins;
create trigger trg_check_in_cooldown
  before insert on public.check_ins
  for each row execute function public.enforce_check_in_cooldown();

-- ────────────────────────────────────────
-- 3. 체크인 후처리 — total_spots 갱신 + 티어 자동 승급
--   · DISTINCT 스팟 수 기준으로 total_spots 재계산
--   · tier_id는 tiers.min_spots ≤ total_spots 중 가장 높은 rank
-- ────────────────────────────────────────
create or replace function public.recompute_user_progress(p_user_id uuid)
returns void
language plpgsql
as $$
declare
  v_total integer;
  v_tier  smallint;
begin
  select count(distinct spot_id) into v_total
  from public.check_ins
  where user_id = p_user_id;

  select id into v_tier
  from public.tiers
  where min_spots <= v_total
  order by min_spots desc, rank asc
  limit 1;

  -- 매칭 안 되면 가장 낮은 티어 (rank 7 — 여행자)
  if v_tier is null then
    select id into v_tier
    from public.tiers
    order by rank desc
    limit 1;
  end if;

  update public.users
     set total_spots = v_total,
         tier_id     = v_tier
   where id = p_user_id;
end;
$$;

create or replace function public.handle_check_in_after()
returns trigger
language plpgsql
as $$
begin
  if (tg_op = 'INSERT') then
    perform public.recompute_user_progress(new.user_id);
  elsif (tg_op = 'DELETE') then
    perform public.recompute_user_progress(old.user_id);
  end if;
  return null;
end;
$$;

drop trigger if exists trg_check_in_after on public.check_ins;
create trigger trg_check_in_after
  after insert or delete on public.check_ins
  for each row execute function public.handle_check_in_after();

-- ────────────────────────────────────────
-- 4. wishlists
-- ────────────────────────────────────────
create table if not exists public.wishlists (
  id          bigserial primary key,
  user_id     uuid   not null references public.users(id) on delete cascade,
  spot_id     bigint not null references public.spots(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (user_id, spot_id)
);

comment on table public.wishlists is '사용자별 위시리스트 — (user_id, spot_id) 유니크';

create index if not exists wishlists_user_idx on public.wishlists (user_id, created_at desc);

-- ────────────────────────────────────────
-- 5. RLS — 본인 데이터만 INSERT/UPDATE/DELETE
-- ────────────────────────────────────────
alter table public.check_ins enable row level security;
alter table public.wishlists enable row level security;

-- check_ins: SELECT는 본인만 (개인 활동 비공개) — 향후 공개 옵션 별도 필드로
drop policy if exists "check_ins_select_self" on public.check_ins;
create policy "check_ins_select_self"
  on public.check_ins for select
  using (auth.uid() = user_id);

drop policy if exists "check_ins_insert_self" on public.check_ins;
create policy "check_ins_insert_self"
  on public.check_ins for insert
  with check (auth.uid() = user_id);

drop policy if exists "check_ins_delete_self" on public.check_ins;
create policy "check_ins_delete_self"
  on public.check_ins for delete
  using (auth.uid() = user_id);

-- wishlists: 본인만 모두 가능
drop policy if exists "wishlists_select_self" on public.wishlists;
create policy "wishlists_select_self"
  on public.wishlists for select
  using (auth.uid() = user_id);

drop policy if exists "wishlists_insert_self" on public.wishlists;
create policy "wishlists_insert_self"
  on public.wishlists for insert
  with check (auth.uid() = user_id);

drop policy if exists "wishlists_delete_self" on public.wishlists;
create policy "wishlists_delete_self"
  on public.wishlists for delete
  using (auth.uid() = user_id);
