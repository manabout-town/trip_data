-- ════════════════════════════════════════════════════════════════════
-- Phase 5 — 커뮤니티 (posts · post_likes · post_reports)
-- ════════════════════════════════════════════════════════════════════

-- ────────────────────────────────────────
-- 1. posts
-- ────────────────────────────────────────
create table if not exists public.posts (
  id          bigserial primary key,
  user_id     uuid    not null references public.users(id) on delete cascade,
  spot_id     bigint  references public.spots(id) on delete set null,
  body        text    not null check (length(btrim(body)) between 1 and 500),
  photo_url   text,
  like_count  integer not null default 0,
  is_hidden   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
comment on table public.posts is '커뮤니티 후기 게시글';

create index if not exists posts_recent_idx on public.posts (created_at desc) where is_hidden = false;
create index if not exists posts_user_idx   on public.posts (user_id, created_at desc);
create index if not exists posts_spot_idx   on public.posts (spot_id, created_at desc) where spot_id is not null;
create index if not exists posts_popular_idx on public.posts (like_count desc, created_at desc) where is_hidden = false;

drop trigger if exists trg_posts_updated_at on public.posts;
create trigger trg_posts_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

-- ────────────────────────────────────────
-- 2. post_likes — (user, post) 유니크
-- ────────────────────────────────────────
create table if not exists public.post_likes (
  id         bigserial primary key,
  user_id    uuid   not null references public.users(id) on delete cascade,
  post_id    bigint not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, post_id)
);
create index if not exists post_likes_post_idx on public.post_likes (post_id);

-- 좋아요 INSERT/DELETE 시 posts.like_count 자동 동기화
create or replace function public.sync_post_like_count()
returns trigger language plpgsql as $$
begin
  if (tg_op = 'INSERT') then
    update public.posts set like_count = like_count + 1 where id = new.post_id;
  elsif (tg_op = 'DELETE') then
    update public.posts set like_count = greatest(0, like_count - 1) where id = old.post_id;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_post_likes_count on public.post_likes;
create trigger trg_post_likes_count
  after insert or delete on public.post_likes
  for each row execute function public.sync_post_like_count();

-- ────────────────────────────────────────
-- 3. post_reports — 신고
-- ────────────────────────────────────────
do $$ begin
  create type report_reason as enum ('spam', 'inappropriate', 'harassment', 'other');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type report_status as enum ('open', 'reviewed', 'dismissed', 'removed');
exception when duplicate_object then null;
end $$;

create table if not exists public.post_reports (
  id          bigserial primary key,
  post_id     bigint not null references public.posts(id) on delete cascade,
  reporter_id uuid   not null references public.users(id) on delete cascade,
  reason      report_reason not null,
  detail      text,
  status      report_status not null default 'open',
  created_at  timestamptz not null default now(),
  unique (post_id, reporter_id)  -- 같은 사용자 중복 신고 방지
);
create index if not exists post_reports_status_idx on public.post_reports (status, created_at desc);

-- 같은 글에 신고가 3건 이상 누적되면 is_hidden 자동 활성화
create or replace function public.maybe_auto_hide_post()
returns trigger language plpgsql as $$
declare
  v_count integer;
begin
  select count(*) into v_count
  from public.post_reports
  where post_id = new.post_id and status = 'open';
  if v_count >= 3 then
    update public.posts set is_hidden = true where id = new.post_id;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_post_reports_auto_hide on public.post_reports;
create trigger trg_post_reports_auto_hide
  after insert on public.post_reports
  for each row execute function public.maybe_auto_hide_post();

-- ────────────────────────────────────────
-- 4. 조회용 뷰 — posts + author + spot 메타 join
-- ────────────────────────────────────────
create or replace view public.post_with_meta_v as
select
  p.id, p.user_id, p.spot_id, p.body, p.photo_url, p.like_count, p.is_hidden,
  p.created_at,
  u.nickname        as author_nickname,
  u.tier_id         as author_tier_id,
  t.icon            as author_tier_icon,
  t.color           as author_tier_color,
  t.name_ko         as author_tier_name,
  s.name_ko         as spot_name,
  s.district_id     as spot_district_id,
  d.name_ko         as district_name,
  d.color_hex       as district_color
from public.posts p
left join public.users u     on u.id = p.user_id
left join public.tiers t     on t.id = u.tier_id
left join public.spots s     on s.id = p.spot_id
left join public.districts d on d.id = s.district_id;

comment on view public.post_with_meta_v is '게시글 + 작성자 티어 + 스팟 정보 조인 (UI용)';

-- ────────────────────────────────────────
-- 5. RLS
-- ────────────────────────────────────────
alter table public.posts        enable row level security;
alter table public.post_likes   enable row level security;
alter table public.post_reports enable row level security;

-- posts: 숨김 아닌 글은 모두 SELECT, 본인 글은 항상 SELECT
drop policy if exists "posts_select_visible" on public.posts;
create policy "posts_select_visible"
  on public.posts for select
  using (is_hidden = false or auth.uid() = user_id);

drop policy if exists "posts_insert_self" on public.posts;
create policy "posts_insert_self"
  on public.posts for insert
  with check (auth.uid() = user_id);

drop policy if exists "posts_update_self" on public.posts;
create policy "posts_update_self"
  on public.posts for update
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "posts_delete_self" on public.posts;
create policy "posts_delete_self"
  on public.posts for delete
  using (auth.uid() = user_id);

-- post_likes: 본인 좋아요만 조작, SELECT는 누구나
drop policy if exists "post_likes_select_all" on public.post_likes;
create policy "post_likes_select_all"
  on public.post_likes for select
  using (true);

drop policy if exists "post_likes_insert_self" on public.post_likes;
create policy "post_likes_insert_self"
  on public.post_likes for insert
  with check (auth.uid() = user_id);

drop policy if exists "post_likes_delete_self" on public.post_likes;
create policy "post_likes_delete_self"
  on public.post_likes for delete
  using (auth.uid() = user_id);

-- post_reports: 본인 신고 INSERT만, SELECT는 본인 + service_role
drop policy if exists "post_reports_select_self" on public.post_reports;
create policy "post_reports_select_self"
  on public.post_reports for select
  using (auth.uid() = reporter_id);

drop policy if exists "post_reports_insert_self" on public.post_reports;
create policy "post_reports_insert_self"
  on public.post_reports for insert
  with check (auth.uid() = reporter_id);
