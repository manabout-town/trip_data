-- ════════════════════════════════════════════════════════════════════
-- Busan Conquest — Phase 1 마이그레이션
-- 사용자 프로필 테이블 + handle_new_user 트리거 + RLS 정책
-- ════════════════════════════════════════════════════════════════════

-- ────────────────────────────────────────
-- 1. tiers 테이블 (Phase 2에서 시드 적재)
-- ────────────────────────────────────────
create table if not exists public.tiers (
  id          smallint primary key,
  rank        smallint not null,
  name_ko     text not null,
  name_en     text not null,
  min_spots   integer not null default 0,
  icon        text,
  color       text,
  created_at  timestamptz not null default now()
);

comment on table public.tiers is '사용자 티어 마스터 (해동검객 ~ 여행자, 7단계)';

-- 기본 티어 — Phase 2에서 시드와 통합 가능
insert into public.tiers (id, rank, name_ko, name_en, min_spots, icon, color) values
  (7, 7, '여행자',    'Wanderer',         0,   '🗺', '#8E8E93'),
  (6, 6, '자갈치꾼',  'Jagalchi Fisher',  20,  '🐟', '#32ADE6'),
  (5, 5, '낙동강수',  'Nakdong Voyager',  50,  '⚓', '#FF9500'),
  (4, 4, '해운대인',  'Haeundae Dweller', 80,  '🌊', '#AF52DE'),
  (3, 3, '황금갈매기','Golden Seagull',   120, '🦅', '#34C759'),
  (2, 2, '부산대사',  'Busan Ambassador', 200, '🏯', '#3478F6'),
  (1, 1, '해동검객',  'Haedong Master',   300, '⚔', '#FFB800')
on conflict (id) do nothing;

-- ────────────────────────────────────────
-- 2. users 프로필 테이블 (auth.users 1:1)
-- ────────────────────────────────────────
create table if not exists public.users (
  id                 uuid primary key references auth.users(id) on delete cascade,
  email              text not null,
  nickname           text not null,
  tier_id            smallint not null default 7 references public.tiers(id),
  total_spots        integer not null default 0,
  marketing_opt_in   boolean not null default false,
  location_opt_in    boolean not null default false,
  avatar_url         text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

comment on table public.users is '사용자 프로필 — auth.users와 1:1 (id 공유)';
create unique index if not exists users_nickname_lower_idx on public.users (lower(nickname));

-- ────────────────────────────────────────
-- 3. updated_at 자동 갱신 트리거
-- ────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

-- ────────────────────────────────────────
-- 4. auth.users INSERT 시 프로필 자동 생성
-- ────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_nickname text;
begin
  -- 이메일·OAuth 모두 raw_user_meta_data를 통해 닉네임 받음
  v_nickname := coalesce(
    new.raw_user_meta_data ->> 'nickname',
    split_part(new.email, '@', 1)
  );

  insert into public.users (
    id, email, nickname,
    location_opt_in, marketing_opt_in
  ) values (
    new.id,
    new.email,
    v_nickname,
    coalesce((new.raw_user_meta_data ->> 'location_opt_in')::boolean, false),
    coalesce((new.raw_user_meta_data ->> 'marketing_opt_in')::boolean, false)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ────────────────────────────────────────
-- 5. RLS 정책
-- ────────────────────────────────────────
alter table public.users  enable row level security;
alter table public.tiers  enable row level security;

-- users: 모두 SELECT 가능(랭킹 표시), INSERT/UPDATE는 본인만
drop policy if exists "users_select_all" on public.users;
create policy "users_select_all"
  on public.users for select
  using (true);

drop policy if exists "users_insert_self" on public.users;
create policy "users_insert_self"
  on public.users for insert
  with check (auth.uid() = id);

drop policy if exists "users_update_self" on public.users;
create policy "users_update_self"
  on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "users_delete_self" on public.users;
create policy "users_delete_self"
  on public.users for delete
  using (auth.uid() = id);

-- tiers: 모두 읽기 가능, 쓰기는 service_role만
drop policy if exists "tiers_select_all" on public.tiers;
create policy "tiers_select_all"
  on public.tiers for select
  using (true);
