-- ════════════════════════════════════════════════════════════════════
-- Phase 2.1 — districts (부산 16개 구·군)
-- ════════════════════════════════════════════════════════════════════

create table if not exists public.districts (
  id            smallint primary key,
  name_ko       text    not null unique,
  name_en       text    not null,
  -- 행정구역 중심점 (지도 카메라 초기 좌표)
  center_lat    numeric(9,6) not null,
  center_lng    numeric(9,6) not null,
  -- v2 HTML 시연용 디자인 토큰: 정복 색상 (기본은 brand blue)
  color_hex     text not null default '#3478F6',
  -- Phase 4에서 폴리곤(GeoJSON) 추가 — 우선은 NULL 허용
  polygon       jsonb,
  total_spots   integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table public.districts is '부산 16개 구·군 마스터';

drop trigger if exists trg_districts_updated_at on public.districts;
create trigger trg_districts_updated_at
  before update on public.districts
  for each row execute function public.set_updated_at();

-- ────────────────────────────────────────
-- 시드 — 부산광역시 16개 구·군
-- 좌표는 각 구청·중심부 기준 (소수점 4자리 반올림)
-- ────────────────────────────────────────
insert into public.districts (id, name_ko, name_en, center_lat, center_lng, color_hex) values
  ( 1, '중구',      'Jung-gu',     35.1064, 129.0322, '#3478F6'),
  ( 2, '서구',      'Seo-gu',      35.0975, 129.0244, '#5B9BFF'),
  ( 3, '동구',      'Dong-gu',     35.1294, 129.0451, '#1D5FD8'),
  ( 4, '영도구',    'Yeongdo-gu',  35.0908, 129.0680, '#34C759'),
  ( 5, '부산진구',  'Busanjin-gu', 35.1626, 129.0533, '#FF6B35'),
  ( 6, '동래구',    'Dongnae-gu',  35.2046, 129.0837, '#FFB800'),
  ( 7, '남구',      'Nam-gu',      35.1335, 129.0843, '#AF52DE'),
  ( 8, '북구',      'Buk-gu',      35.1972, 128.9905, '#32ADE6'),
  ( 9, '해운대구',  'Haeundae-gu', 35.1631, 129.1635, '#FF3B30'),
  (10, '사하구',    'Saha-gu',     35.1043, 128.9745, '#FF9500'),
  (11, '금정구',    'Geumjeong-gu',35.2429, 129.0928, '#3478F6'),
  (12, '강서구',    'Gangseo-gu',  35.2122, 128.9805, '#34C759'),
  (13, '연제구',    'Yeonje-gu',   35.1763, 129.0796, '#5B9BFF'),
  (14, '수영구',    'Suyeong-gu',  35.1453, 129.1131, '#AF52DE'),
  (15, '사상구',    'Sasang-gu',   35.1525, 128.9911, '#FF6B35'),
  (16, '기장군',    'Gijang-gun',  35.2447, 129.2227, '#1D5FD8')
on conflict (id) do update set
  name_ko    = excluded.name_ko,
  name_en    = excluded.name_en,
  center_lat = excluded.center_lat,
  center_lng = excluded.center_lng,
  color_hex  = excluded.color_hex;

-- ────────────────────────────────────────
-- RLS — 모두 SELECT, 수정은 service_role 한정
-- ────────────────────────────────────────
alter table public.districts enable row level security;

drop policy if exists "districts_select_all" on public.districts;
create policy "districts_select_all"
  on public.districts for select
  using (true);
