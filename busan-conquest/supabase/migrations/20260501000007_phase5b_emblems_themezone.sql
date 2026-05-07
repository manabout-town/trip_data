-- ════════════════════════════════════════════════════════════════════
-- 명세 보강: 16개 구·군 특화 엠블럼 + 테마존(해안권/내륙권/도심권)
--   · districts.emblem_emoji   — 정복 시 획득 디지털 엠블럼
--   · districts.theme_zone     — 해안권/내륙권/도심권 테마 분류
--   · districts.tagline        — 한 줄 슬로건 (도감 카드용)
-- ════════════════════════════════════════════════════════════════════

alter table public.districts
  add column if not exists emblem_emoji text not null default '🏯',
  add column if not exists theme_zone   text not null default 'urban'
    check (theme_zone in ('coast','inland','urban','peninsula')),
  add column if not exists tagline      text;

comment on column public.districts.emblem_emoji is '정복 시 획득하는 디지털 엠블럼';
comment on column public.districts.theme_zone   is '테마 도감 분류 — coast(해안권)·inland(내륙권)·urban(도심권)·peninsula(반도)';

-- 16개 구·군 엠블럼/테마존/태그라인 시드 갱신
update public.districts set emblem_emoji = e, theme_zone = z, tagline = t from (values
  ( 1, '🌊', 'coast',     '근현대사가 살아있는 부산의 심장'),
  ( 2, '🌅', 'coast',     '송도와 임시수도, 역사의 길'),
  ( 3, '🚂', 'coast',     '산복도로의 기억을 간직한 곳'),
  ( 4, '⛴',  'peninsula', '바다 위의 섬, 영도의 낭만'),
  ( 5, '🛍', 'urban',     '서면, 부산 도심의 중심'),
  ( 6, '🏯', 'inland',    '온천과 동래읍성, 천년 동래'),
  ( 7, '🕊', 'coast',     'UN기념공원, 평화의 성지'),
  ( 8, '🚴', 'inland',    '낙동강과 금정산이 만나는 곳'),
  ( 9, '🏖', 'coast',     '해운대, 부산의 얼굴'),
  (10, '🎨', 'coast',     '감천문화마을, 한국의 마추픽추'),
  (11, '⛰', 'inland',    '범어사와 금정산, 부산의 영산'),
  (12, '🌾', 'inland',    '낙동강 하구의 너른 들녘'),
  (13, '🏟', 'urban',     '시청과 아시아드, 행정의 중심'),
  (14, '🌉', 'coast',     '광안대교 야경의 도시'),
  (15, '🏞', 'inland',    '삼락생태공원의 자전거 천국'),
  (16, '🐟', 'coast',     '해동용궁사와 멸치의 고장')
) as v(id,e,z,t)
where districts.id = v.id;
