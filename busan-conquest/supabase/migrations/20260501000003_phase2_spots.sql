-- ════════════════════════════════════════════════════════════════════
-- Phase 2.2 — spots (부산 관광 스팟 ~150개 시드)
-- ════════════════════════════════════════════════════════════════════

-- 카테고리 enum (v2 HTML cat 필드 기준 + 확장)
do $$ begin
  create type spot_category as enum ('history', 'nature', 'food', 'culture', 'view', 'shopping');
exception when duplicate_object then null;
end $$;

create table if not exists public.spots (
  id           bigserial primary key,
  district_id  smallint not null references public.districts(id) on delete restrict,
  name_ko      text not null,
  name_en      text,
  description  text,
  category     spot_category not null default 'culture',
  tags         text[] not null default '{}',
  lat          numeric(9,6) not null,
  lng          numeric(9,6) not null,
  rating       numeric(3,2) not null default 0 check (rating between 0 and 5),
  review_count integer not null default 0,
  photo_url    text,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table public.spots is '부산 관광 스팟 마스터 (district_id로 구·군 그룹핑)';

create index if not exists spots_district_idx on public.spots (district_id);
create index if not exists spots_category_idx on public.spots (category);
create index if not exists spots_geo_idx     on public.spots (lat, lng);

drop trigger if exists trg_spots_updated_at on public.spots;
create trigger trg_spots_updated_at
  before update on public.spots
  for each row execute function public.set_updated_at();

-- ────────────────────────────────────────
-- 시드 — 부산 실제 명소 약 150개 (공공데이터/관광공사 기준 정리)
-- 평점·리뷰수는 v2 더미값 그대로 (Phase 4에서 실제 OpenAPI 연동)
-- ────────────────────────────────────────
insert into public.spots (district_id, name_ko, name_en, category, tags, lat, lng, rating, review_count) values
  -- ───── 1. 중구 (12) ─────
  (1, '자갈치시장',     'Jagalchi Market',         'food',     ARRAY['음식','전통시장','수산'],   35.0966, 129.0307, 4.7, 3120),
  (1, '용두산공원',     'Yongdusan Park',          'view',     ARRAY['전망','역사','산책'],       35.1010, 129.0322, 4.5, 1876),
  (1, '부산타워',       'Busan Tower',             'view',     ARRAY['전망','야경','랜드마크'],   35.1010, 129.0322, 4.4, 2340),
  (1, '국제시장',       'Gukje Market',            'shopping', ARRAY['전통시장','쇼핑','음식'],   35.1015, 129.0286, 4.5, 2950),
  (1, '깡통시장',       'Kkangtong Market',        'food',     ARRAY['야시장','음식','분식'],     35.0995, 129.0282, 4.4, 1820),
  (1, '보수동책방골목', 'Bosu-dong Book Street',   'culture',  ARRAY['역사','문화','책'],         35.1015, 129.0252, 4.3, 870),
  (1, '광복로',         'Gwangbok-ro',             'shopping', ARRAY['쇼핑','거리','패션'],       35.0998, 129.0312, 4.2, 1450),
  (1, 'BIFF광장',       'BIFF Square',             'culture',  ARRAY['영화','거리','음식'],       35.0985, 129.0289, 4.3, 1670),
  (1, '40계단',         '40 Steps',                'history',  ARRAY['역사','피란','계단'],       35.1117, 129.0388, 4.0, 540),
  (1, '동광동 인쇄골목','Donggwang Print Alley',   'culture',  ARRAY['골목','인쇄','역사'],       35.1031, 129.0341, 3.9, 210),
  (1, '남포동',         'Nampo-dong',              'shopping', ARRAY['쇼핑','거리','젊음'],       35.0985, 129.0294, 4.4, 2100),
  (1, '영주동 산복도로','Yeongju-dong Sanbok-do',  'view',     ARRAY['전망','산복도로','야경'],   35.1086, 129.0349, 4.1, 380),

  -- ───── 2. 서구 (9) ─────
  (2, '송도해수욕장',     'Songdo Beach',           'nature',  ARRAY['해변','자연','산책'],       35.0747, 129.0218, 4.7, 2900),
  (2, '송도해상케이블카', 'Songdo Air Cruise',      'view',    ARRAY['전망','케이블카','데이트'], 35.0768, 129.0211, 4.6, 4100),
  (2, '송도구름산책로',   'Songdo Skywalk',         'view',    ARRAY['산책','해변','스카이워크'], 35.0743, 129.0203, 4.5, 1650),
  (2, '암남공원',         'Amnam Park',             'nature',  ARRAY['공원','산책','해안'],       35.0691, 129.0119, 4.4, 720),
  (2, '부민동 임시수도기념관','Provisional Capital Memorial','history', ARRAY['역사','한국전쟁','박물관'],35.1056, 129.0188, 4.2, 410),
  (2, '충무동 새벽시장',  'Chungmu Dawn Market',    'food',    ARRAY['전통시장','수산','새벽'],   35.0918, 129.0264, 4.1, 380),
  (2, '동대신동 산책로',  'Dongdaesin Trail',       'nature',  ARRAY['산책','동네','조용'],       35.1083, 129.0177, 3.8, 90),
  (2, '서대신동 꽃마을',  'Seodaesin Flower Village','culture',ARRAY['벽화','마을','사진'],       35.1141, 129.0159, 4.0, 250),
  (2, '구덕운동장',       'Gudeok Stadium',         'culture', ARRAY['스포츠','경기장','행사'],   35.1064, 129.0145, 4.0, 320),

  -- ───── 3. 동구 (11) ─────
  (3, '부산역',          'Busan Station',          'culture', ARRAY['교통','랜드마크','광장'],   35.1145, 129.0410, 4.2, 5400),
  (3, '차이나타운',      'Chinatown',              'food',    ARRAY['중화','거리','음식'],       35.1155, 129.0418, 4.1, 1380),
  (3, '텍사스거리',      'Texas Street',           'culture', ARRAY['거리','다국적','야경'],     35.1158, 129.0421, 3.9, 720),
  (3, '초량이바구길',    'Choryang Ibagu Road',    'history', ARRAY['산복도로','역사','산책'],   35.1196, 129.0387, 4.4, 980),
  (3, '168계단',         '168 Steps',              'history', ARRAY['계단','전망','피란'],       35.1188, 129.0395, 4.3, 760),
  (3, '이바구캠프',      'Ibagu Camp',             'view',    ARRAY['전망','카페','산복도로'],   35.1207, 129.0376, 4.2, 540),
  (3, '정란각',          'Jeongnangak',            'history', ARRAY['일제건축','역사','한옥'],   35.1235, 129.0445, 4.0, 290),
  (3, '부산진성',        'Busanjin Fortress',      'history', ARRAY['역사','성곽','임진왜란'],   35.1303, 129.0506, 4.0, 220),
  (3, '수정공원',        'Sujeong Park',           'nature',  ARRAY['공원','벚꽃','산책'],       35.1259, 129.0438, 4.0, 410),
  (3, '좌천동가구거리',  'Jwacheon Furniture St',  'shopping',ARRAY['거리','가구','쇼핑'],       35.1320, 129.0503, 3.7, 130),
  (3, '범일동 광장시장', 'Beomil Gwangjang Market','food',    ARRAY['전통시장','분식','음식'],   35.1342, 129.0556, 4.2, 660),

  -- ───── 4. 영도구 (14) ─────
  (4, '태종대',          'Taejongdae',             'nature',  ARRAY['해안','자연','전망대'],     35.0537, 129.0866, 4.7, 6800),
  (4, '흰여울문화마을',  'Huinnyeoul Culture Vill','culture', ARRAY['벽화','해안','마을'],       35.0779, 129.0521, 4.6, 3200),
  (4, '깡깡이예술마을',  'Kkangkkangi Art Village','culture', ARRAY['예술','조선소','마을'],     35.0879, 129.0451, 4.3, 980),
  (4, '영도다리',        'Yeongdo Bridge',         'view',    ARRAY['랜드마크','다리','야경'],   35.0978, 129.0383, 4.4, 2100),
  (4, '절영해안산책로',  'Jeolyeong Coastal Walk', 'nature',  ARRAY['산책','해안','전망'],       35.0816, 129.0570, 4.5, 1450),
  (4, '봉래산',          'Bongnaesan',             'nature',  ARRAY['등산','전망','자연'],       35.0852, 129.0744, 4.3, 510),
  (4, '한국해양대학교',  'Korea Maritime Univ',    'culture', ARRAY['대학','캠퍼스','해안'],     35.0823, 129.0884, 4.2, 380),
  (4, '동삼동패총전시관','Dongsam Shell Mound',    'history', ARRAY['선사유적','박물관','역사'], 35.0823, 129.0865, 4.0, 220),
  (4, '신선동 무지개길', 'Sinseon-dong Rainbow',   'culture', ARRAY['벽화','마을','사진'],       35.0889, 129.0531, 4.1, 290),
  (4, '청학배수지전망대','Cheonghak Lookout',      'view',    ARRAY['전망','야경','산책'],       35.0942, 129.0498, 4.2, 180),
  (4, '봉래동 물량장',   'Bongnae Wharf',          'food',    ARRAY['포구','수산','회'],         35.0892, 129.0462, 4.0, 140),
  (4, '영선동 해안산책', 'Yeongseon Walk',         'nature',  ARRAY['산책','해안','조용'],       35.0961, 129.0497, 4.0, 120),
  (4, '국립해양박물관',  'Maritime Museum',        'culture', ARRAY['박물관','해양','체험'],     35.0840, 129.0904, 4.5, 1670),
  (4, '아미르공원',      'Amir Park',              'nature',  ARRAY['공원','해안','산책'],       35.0865, 129.0922, 4.3, 240),

  -- ───── 5. 부산진구 (16) ─────
  (5, '서면',            'Seomyeon',               'shopping',ARRAY['도심','쇼핑','음식'],       35.1576, 129.0590, 4.5, 6700),
  (5, '부산시민공원',    'Busan Citizens Park',    'nature',  ARRAY['공원','산책','가족'],       35.1654, 129.0571, 4.7, 4100),
  (5, '송상현광장',      'Songsanghyeon Plaza',    'culture', ARRAY['광장','역사','분수'],       35.1685, 129.0625, 4.3, 870),
  (5, '어린이대공원',    'Children''s Grand Park', 'nature',  ARRAY['공원','가족','등산'],       35.1462, 129.0463, 4.4, 1280),
  (5, '백양산',          'Baekyangsan',            'nature',  ARRAY['등산','자연','전망'],       35.1666, 129.0234, 4.3, 410),
  (5, '전포카페거리',    'Jeonpo Cafe Street',     'food',    ARRAY['카페','거리','데이트'],     35.1535, 129.0641, 4.5, 2840),
  (5, '부전시장',        'Bujeon Market',          'food',    ARRAY['전통시장','수산','과일'],   35.1543, 129.0608, 4.2, 1240),
  (5, '황령산',          'Hwangnyeongsan',         'view',    ARRAY['전망','야경','등산'],       35.1452, 129.0848, 4.7, 2400),
  (5, '진시장',          'Jin Market',             'shopping',ARRAY['전통시장','한복','쇼핑'],   35.1380, 129.0516, 4.0, 320),
  (5, '양정역 일대',     'Yangjeong District',     'culture', ARRAY['도심','거리','음식'],       35.1769, 129.0717, 3.8, 240),
  (5, '롯데백화점 부산본점','Lotte Dept Busan',   'shopping',ARRAY['백화점','쇼핑','명품'],     35.1573, 129.0586, 4.4, 1850),
  (5, '서면지하상가',    'Seomyeon Underground',   'shopping',ARRAY['지하상가','쇼핑','패션'],   35.1576, 129.0590, 4.1, 920),
  (5, '가야공원',        'Gaya Park',              'nature',  ARRAY['공원','산책','조용'],       35.1480, 129.0411, 3.9, 180),
  (5, '개금온천',        'Gaegeum Spa',            'culture', ARRAY['온천','휴식','전통'],       35.1542, 129.0263, 4.0, 290),
  (5, '당감골목시장',    'Danggam Market',         'food',    ARRAY['전통시장','분식','동네'],   35.1573, 129.0377, 3.9, 150),
  (5, '초읍 어린이회관', 'Choeup Children''s Hall','culture', ARRAY['가족','체험','과학'],       35.1644, 129.0537, 4.1, 380),

  -- ───── 6. 동래구 (13) ─────
  (6, '온천천',          'Oncheoncheon Stream',    'nature',  ARRAY['산책','자전거','벚꽃'],     35.1925, 129.0759, 4.6, 1980),
  (6, '동래읍성',        'Dongnae Eupseong',       'history', ARRAY['역사','성곽','산책'],       35.2089, 129.0805, 4.4, 720),
  (6, '동래향교',        'Dongnae Hyanggyo',       'history', ARRAY['역사','전통','한옥'],       35.2042, 129.0799, 4.2, 290),
  (6, '동래파전 거리',   'Dongnae Pajeon Alley',   'food',    ARRAY['파전','음식','전통'],       35.2055, 129.0826, 4.5, 1340),
  (6, '충렬사',          'Chungnyeolsa',           'history', ARRAY['역사','임진왜란','사당'],   35.2087, 129.0846, 4.3, 540),
  (6, '복천박물관',      'Bokcheon Museum',        'culture', ARRAY['박물관','선사','역사'],     35.2046, 129.0806, 4.4, 410),
  (6, '명륜동 카페골목', 'Myeongnyun Cafe Alley',  'food',    ARRAY['카페','거리','데이트'],     35.2042, 129.0858, 4.3, 680),
  (6, '안락동 수목원',   'Allak Arboretum',        'nature',  ARRAY['공원','산책','가족'],       35.1925, 129.0962, 4.0, 220),
  (6, '사직야구장',      'Sajik Baseball Stadium', 'culture', ARRAY['스포츠','경기장','롯데'],   35.1942, 129.0617, 4.6, 3850),
  (6, '사직운동장',      'Sajik Stadium',          'culture', ARRAY['스포츠','경기장','행사'],   35.1937, 129.0612, 4.2, 720),
  (6, '동래온천',        'Dongnae Hot Springs',    'culture', ARRAY['온천','전통','휴식'],       35.2095, 129.0837, 4.3, 980),
  (6, '수안역 동래읍성', 'Suan Eupseong',          'history', ARRAY['역사','전쟁기념관','지하철'],35.2027, 129.0840, 4.2, 380),
  (6, '명장공원',        'Myeongjang Park',        'nature',  ARRAY['공원','산책','놀이터'],     35.2087, 129.1024, 3.9, 140),

  -- ───── 7. 남구 (15) ─────
  (7, '이기대',          'Igidae',                 'nature',  ARRAY['해안','산책','전망'],       35.1187, 129.1244, 4.7, 3640),
  (7, '오륙도',          'Oryukdo Islets',         'nature',  ARRAY['섬','해안','전망'],         35.0995, 129.1265, 4.6, 2920),
  (7, '신선대',          'Sinseondae',             'view',    ARRAY['전망','해안','석양'],       35.1014, 129.1171, 4.5, 1240),
  (7, '대연동 카페거리', 'Daeyeon Cafe St',        'food',    ARRAY['카페','거리','데이트'],     35.1342, 129.0916, 4.2, 580),
  (7, '부산박물관',      'Busan Museum',           'culture', ARRAY['박물관','역사','문화'],     35.1305, 129.0972, 4.5, 1980),
  (7, '유엔기념공원',    'UN Memorial Cemetery',   'history', ARRAY['역사','한국전쟁','평화'],   35.1314, 129.0961, 4.7, 1450),
  (7, 'UN조각공원',      'UN Sculpture Park',      'culture', ARRAY['공원','조각','산책'],       35.1330, 129.0978, 4.3, 480),
  (7, '평화공원',        'Peace Park',             'nature',  ARRAY['공원','산책','분수'],       35.1356, 129.0996, 4.4, 720),
  (7, '부경대학교',      'Pukyong National Univ',  'culture', ARRAY['대학','캠퍼스','문화'],     35.1346, 129.1051, 4.2, 540),
  (7, '경성대학교',      'Kyungsung University',   'culture', ARRAY['대학','캠퍼스','젊음'],     35.1395, 129.1020, 4.2, 620),
  (7, '용호별빛공원',    'Yongho Starlight Park',  'view',    ARRAY['전망','야경','데이트'],     35.1192, 129.1138, 4.5, 1340),
  (7, '우암동 도시숲',   'Uam Forest',             'nature',  ARRAY['숲','산책','조용'],         35.1148, 129.0833, 4.0, 180),
  (7, '문현금융단지',    'Munhyeon Finance Town',  'culture', ARRAY['랜드마크','건축','야경'],   35.1396, 129.0668, 4.0, 290),
  (7, '감만부두 야경',   'Gamman Port View',       'view',    ARRAY['항만','야경','산업'],       35.1059, 129.0852, 4.0, 140),
  (7, '광안리뷰 카페',   'Gwangalli View Cafe',    'food',    ARRAY['카페','전망','광안대교'],   35.1357, 129.1186, 4.4, 720),

  -- ───── 8. 북구 (10) ─────
  (8, '화명생태공원',    'Hwamyeong Eco Park',     'nature',  ARRAY['공원','자전거','강변'],     35.2371, 129.0065, 4.6, 1860),
  (8, '만덕고개',        'Mandeok Pass',           'nature',  ARRAY['등산','드라이브','전망'],   35.2225, 129.0376, 4.2, 410),
  (8, '금정산성',        'Geumjeong Fortress',     'history', ARRAY['역사','성곽','등산'],       35.2502, 129.0556, 4.5, 1280),
  (8, '구포역',          'Gupo Station',           'culture', ARRAY['교통','역사','시장'],       35.2103, 128.9928, 4.0, 320),
  (8, '구포시장',        'Gupo Market',            'food',    ARRAY['전통시장','국수','음식'],   35.2118, 128.9943, 4.4, 980),
  (8, '덕천동 먹자골목', 'Deokcheon Food Alley',   'food',    ARRAY['거리','음식','술집'],       35.2096, 129.0146, 4.2, 540),
  (8, '만덕동 산책로',   'Mandeok Trail',           'nature',  ARRAY['산책','동네','자연'],       35.2206, 129.0358, 3.9, 120),
  (8, '금성동 산성마을', 'Geumseong Sanseong Vill','culture', ARRAY['전통','한옥','음식'],       35.2585, 129.0556, 4.3, 380),
  (8, '낙동강 자전거길', 'Nakdong Bike Trail',     'nature',  ARRAY['자전거','강변','산책'],     35.2256, 128.9856, 4.5, 720),
  (8, '구포왜성',        'Gupo Waeseong',          'history', ARRAY['역사','성곽','임진왜란'],   35.2105, 128.9921, 3.9, 90),

  -- ───── 9. 해운대구 (18) ─────
  (9, '해운대해수욕장',  'Haeundae Beach',         'nature',  ARRAY['해변','자연','관광'],       35.1587, 129.1604, 4.9, 8821),
  (9, '동백섬',          'Dongbaek Island',        'nature',  ARRAY['섬','산책','등대'],         35.1539, 129.1502, 4.7, 3210),
  (9, '누리마루 APEC하우스','Nurimaru APEC House','culture',  ARRAY['건축','역사','전망'],       35.1530, 129.1505, 4.5, 2080),
  (9, '청사포 다릿돌전망대','Cheongsapo Skywalk', 'view',     ARRAY['전망','해안','스카이워크'], 35.1564, 129.1923, 4.5, 1340),
  (9, '송정해수욕장',    'Songjeong Beach',        'nature',  ARRAY['해변','서핑','조용'],       35.1788, 129.2000, 4.6, 2450),
  (9, '달맞이고개',      'Dalmaji Hill',           'view',    ARRAY['전망','드라이브','달'],     35.1604, 129.1846, 4.5, 1820),
  (9, '해운대 블루라인파크','Blue Line Park',     'view',     ARRAY['스카이캡슐','해변','관광'], 35.1574, 129.1862, 4.7, 4860),
  (9, '해운대시장',      'Haeundae Market',        'food',    ARRAY['전통시장','분식','수산'],   35.1620, 129.1626, 4.3, 1260),
  (9, '미포철길',        'Mipo Rail',              'view',    ARRAY['해안','철길','데이트'],    35.1584, 129.1758, 4.3, 980),
  (9, '마린시티',        'Marine City',            'view',    ARRAY['고층','야경','거리'],       35.1535, 129.1442, 4.5, 2240),
  (9, '영화의전당',      'Busan Cinema Center',    'culture', ARRAY['영화','건축','BIFF'],       35.1714, 129.1314, 4.6, 2780),
  (9, '센텀시티',        'Centum City',            'shopping',ARRAY['쇼핑','대형','놀이'],      35.1685, 129.1294, 4.5, 4120),
  (9, '신세계백화점 센텀','Shinsegae Centum',     'shopping', ARRAY['백화점','쇼핑','명품'],     35.1685, 129.1294, 4.6, 3540),
  (9, '벡스코',          'BEXCO',                  'culture', ARRAY['전시장','컨벤션','행사'],   35.1689, 129.1325, 4.4, 1620),
  (9, '우동 회센터',     'Udong Hoe Center',       'food',    ARRAY['회','음식','수산'],         35.1647, 129.1450, 4.3, 740),
  (9, '좌동 재래시장',   'Jwadong Market',         'food',    ARRAY['전통시장','분식','동네'],   35.1717, 129.1751, 4.0, 380),
  (9, '반여 동물원',     'Banyeo Zoo',             'culture', ARRAY['동물원','가족','체험'],     35.2040, 129.1352, 4.0, 290),
  (9, '구남로',          'Gunam-ro',               'shopping',ARRAY['거리','쇼핑','음식'],     35.1612, 129.1611, 4.3, 1480),

  -- ───── 10. 사하구 (11) ─────
  (10,'감천문화마을',    'Gamcheon Culture Vill',  'culture', ARRAY['벽화','마을','예술'],       35.0975, 129.0103, 4.8, 5640),
  (10,'다대포해수욕장',  'Dadaepo Beach',          'nature',  ARRAY['해변','석양','자연'],       35.0476, 128.9659, 4.7, 2640),
  (10,'다대포 꿈의낙조분수','Dadaepo Sunset Fountain','culture',ARRAY['분수','석양','데이트'], 35.0496, 128.9663, 4.6, 1820),
  (10,'몰운대',          'Molundae',               'nature',  ARRAY['해안','등산','자연'],       35.0432, 128.9706, 4.4, 540),
  (10,'아미산전망대',    'Amisan Lookout',         'view',    ARRAY['전망','석양','산책'],       35.0631, 128.9691, 4.6, 980),
  (10,'을숙도',          'Eulsukdo',               'nature',  ARRAY['철새','자연','자전거'],     35.1010, 128.9402, 4.5, 1340),
  (10,'낙동강하구에코센터','Nakdong Eco Center',   'culture', ARRAY['생태','체험','가족'],       35.1042, 128.9418, 4.4, 720),
  (10,'장림포구',        'Jangnim Port',           'view',    ARRAY['포구','다채로운집','사진'],35.0784, 128.9656, 4.5, 1680),
  (10,'하단오일장',      'Hadan 5-day Market',     'food',    ARRAY['전통시장','오일장','음식'], 35.1063, 128.9695, 4.2, 380),
  (10,'신평장림산업단지','Sinpyeong Industry',     'culture', ARRAY['산업','역사','거리'],       35.0916, 128.9686, 3.7, 90),
  (10,'괴정초가집 거리', 'Goejeong Old Houses',    'history', ARRAY['전통','한옥','거리'],       35.1015, 128.9892, 4.0, 180),

  -- ───── 11. 금정구 (12) ─────
  (11,'범어사',          'Beomeosa Temple',        'history', ARRAY['절','역사','자연'],         35.2842, 129.0698, 4.7, 2840),
  (11,'금정산',          'Geumjeongsan',           'nature',  ARRAY['등산','자연','전망'],       35.2502, 129.0556, 4.6, 2410),
  (11,'금강공원',        'Geumgang Park',          'nature',  ARRAY['공원','케이블카','등산'],   35.2235, 129.0816, 4.4, 1320),
  (11,'부산대학교',      'Pusan National Univ',    'culture', ARRAY['대학','캠퍼스','거리'],     35.2326, 129.0792, 4.5, 2310),
  (11,'온천장',          'Oncheonjang',            'culture', ARRAY['온천','전통','휴식'],       35.2207, 129.0852, 4.3, 1480),
  (11,'NC백화점 부산대점','NC Dept PNU',          'shopping', ARRAY['백화점','쇼핑','젊음'],     35.2308, 129.0837, 4.3, 1140),
  (11,'노포동 종합터미널','Nopo Bus Terminal',     'culture', ARRAY['교통','쇼핑','광장'],       35.2552, 129.0925, 4.0, 720),
  (11,'장전동 카페거리', 'Jangjeon Cafe Street',   'food',    ARRAY['카페','거리','대학가'],     35.2329, 129.0843, 4.4, 980),
  (11,'구서동 호수공원', 'Guseo Lake Park',        'nature',  ARRAY['호수','산책','가족'],       35.2486, 129.0928, 4.2, 410),
  (11,'회동수원지',      'Hoedong Reservoir',      'nature',  ARRAY['호수','드라이브','산책'],   35.2435, 129.1238, 4.6, 1680),
  (11,'청룡동 산복도로', 'Cheongnyong Sanbok',     'view',    ARRAY['전망','산복도로','드라이브'],35.2706, 129.0742, 4.1, 290),
  (11,'남산동 동네카페', 'Namsan Local Cafe',      'food',    ARRAY['카페','동네','조용'],       35.2625, 129.0852, 4.0, 180),

  -- ───── 12. 강서구 (8) ─────
  (12,'명지오션시티',    'Myeongji Ocean City',    'shopping',ARRAY['신도시','쇼핑','거리'],     35.0894, 128.9243, 4.3, 1340),
  (12,'가덕도',          'Gadeokdo',               'nature',  ARRAY['섬','해안','드라이브'],     35.0286, 128.8307, 4.5, 980),
  (12,'가덕도등대',      'Gadeokdo Lighthouse',    'view',    ARRAY['등대','해안','전망'],       35.0224, 128.8214, 4.6, 540),
  (12,'천성진성',        'Cheonseong Fortress',    'history', ARRAY['역사','성곽','자연'],       35.0274, 128.8195, 4.0, 140),
  (12,'눌차전망대',      'Nulcha Lookout',         'view',    ARRAY['전망','해안','석양'],       35.0440, 128.8458, 4.3, 220),
  (12,'대저생태공원',    'Daejeo Eco Park',        'nature',  ARRAY['공원','자전거','강변'],     35.1873, 128.9498, 4.5, 980),
  (12,'서낙동강 캠핑장', 'Seonakdong Camping',     'nature',  ARRAY['캠핑','강변','가족'],       35.2027, 128.9325, 4.2, 380),
  (12,'명지국제신도시',  'Myeongji Intl. City',    'culture', ARRAY['신도시','거리','쇼핑'],     35.1004, 128.9163, 4.2, 540),

  -- ───── 13. 연제구 (9) ─────
  (13,'부산아시아드주경기장','Asiad Stadium',     'culture',  ARRAY['스포츠','경기장','행사'],   35.1933, 129.0584, 4.4, 1240),
  (13,'부산시청',        'Busan City Hall',        'culture', ARRAY['랜드마크','광장','전망대'], 35.1797, 129.0750, 4.2, 720),
  (13,'시청전망대',      'City Hall Observatory',  'view',    ARRAY['전망','야경','무료'],       35.1797, 129.0750, 4.4, 540),
  (13,'거제동 카페거리', 'Geoje Cafe St',          'food',    ARRAY['카페','거리','조용'],       35.1872, 129.0747, 4.1, 380),
  (13,'연산동 광장',     'Yeonsan Plaza',          'culture', ARRAY['광장','분수','산책'],       35.1817, 129.0867, 4.0, 290),
  (13,'황령산생태공원',  'Hwangnyeong Eco Park',   'nature',  ARRAY['공원','등산','전망'],       35.1452, 129.0848, 4.5, 980),
  (13,'토곡 어린이놀이터','Togok Playground',     'nature',   ARRAY['놀이터','가족','공원'],     35.1825, 129.0955, 3.9, 120),
  (13,'연제구청 광장',   'Yeonje Office Plaza',    'culture', ARRAY['광장','행사','산책'],       35.1770, 129.0793, 3.8, 90),
  (13,'온천천 시민공원', 'Oncheoncheon Citizen',   'nature',  ARRAY['공원','산책','벚꽃'],       35.1845, 129.0779, 4.5, 1280),

  -- ───── 14. 수영구 (10) ─────
  (14,'광안리해수욕장',  'Gwangalli Beach',        'nature',  ARRAY['해변','야경','드론쇼'],     35.1531, 129.1188, 4.8, 5432),
  (14,'광안대교 야경',   'Gwangan Bridge View',    'view',    ARRAY['야경','다리','드라이브'],   35.1463, 129.1227, 4.9, 6280),
  (14,'민락회센터',      'Millak Hoe Center',      'food',    ARRAY['회','음식','수산'],         35.1495, 129.1259, 4.5, 1820),
  (14,'민락수변공원',    'Millak Waterside Park',  'nature',  ARRAY['공원','피크닉','광안리'],   35.1470, 129.1268, 4.7, 2310),
  (14,'수영사적공원',    'Suyeong Historic Park',  'history', ARRAY['역사','공원','산책'],       35.1639, 129.1117, 4.3, 480),
  (14,'F1963',           'F1963',                  'culture', ARRAY['문화복합','카페','전시'],   35.1542, 129.1010, 4.6, 1340),
  (14,'망미단길',        'Mangmi Street',          'food',    ARRAY['카페','거리','젊음'],       35.1672, 129.1060, 4.5, 980),
  (14,'남천동 벚꽃길',   'Namcheon Cherry Rd',     'nature',  ARRAY['벚꽃','산책','봄'],         35.1416, 129.1106, 4.7, 1680),
  (14,'수영팔도시장',    'Suyeong Paldo Market',   'food',    ARRAY['전통시장','음식','동네'],   35.1654, 129.1147, 4.0, 320),
  (14,'민락활어센터',    'Millak Live Fish',       'food',    ARRAY['회','수산','시장'],         35.1503, 129.1247, 4.4, 980),

  -- ───── 15. 사상구 (11) ─────
  (15,'삼락생태공원',    'Samnak Eco Park',        'nature',  ARRAY['공원','자전거','강변'],     35.1721, 128.9656, 4.6, 1980),
  (15,'사상스마트시티',  'Sasang Smart City',      'culture', ARRAY['신도시','거리','쇼핑'],     35.1517, 128.9911, 3.9, 280),
  (15,'사상역',          'Sasang Station',         'culture', ARRAY['교통','광장','쇼핑'],       35.1572, 128.9805, 4.1, 540),
  (15,'엄궁농산물시장',  'Eomgung Market',         'food',    ARRAY['전통시장','농산물','음식'], 35.1259, 128.9742, 4.2, 320),
  (15,'학장천 산책로',   'Hakjangcheon Walk',      'nature',  ARRAY['산책','동네','자전거'],     35.1428, 128.9866, 3.9, 120),
  (15,'주례동 카페거리', 'Jurye Cafe St',          'food',    ARRAY['카페','거리','젊음'],       35.1503, 129.0148, 4.1, 380),
  (15,'감전공원',        'Gamjeon Park',           'nature',  ARRAY['공원','산책','놀이'],       35.1612, 128.9805, 3.8, 110),
  (15,'덕포 시장',       'Deokpo Market',          'food',    ARRAY['전통시장','분식','음식'],   35.1683, 128.9819, 4.0, 220),
  (15,'괘법동 강변길',   'Gwaebeop Riverside',     'nature',  ARRAY['강변','산책','조용'],       35.1581, 128.9843, 3.9, 90),
  (15,'서부버스터미널',  'Seobu Bus Terminal',     'culture', ARRAY['교통','광장','쇼핑'],       35.1582, 128.9803, 4.0, 410),
  (15,'모라공원',        'Mora Park',              'nature',  ARRAY['공원','놀이터','가족'],     35.1755, 128.9742, 3.8, 80),

  -- ───── 16. 기장군 (14) ─────
  (16,'해동용궁사',      'Haedong Yonggungsa',     'history', ARRAY['절','해안','일출'],         35.1885, 129.2233, 4.8, 6240),
  (16,'일광해수욕장',    'Ilgwang Beach',          'nature',  ARRAY['해변','자연','조용'],       35.2606, 129.2378, 4.6, 1820),
  (16,'임랑해수욕장',    'Imrang Beach',           'nature',  ARRAY['해변','자연','캠핑'],       35.3147, 129.2599, 4.5, 980),
  (16,'죽성성당',        'Jukseong Cathedral',     'culture', ARRAY['건축','드라마','해안'],     35.2415, 129.2486, 4.5, 1240),
  (16,'죽성리왜성',      'Jukseongri Waeseong',    'history', ARRAY['역사','성곽','임진왜란'],   35.2401, 129.2458, 4.0, 220),
  (16,'송정관광지',      'Songjeong Tourist',      'nature',  ARRAY['해변','관광','음식'],       35.1788, 129.2000, 4.4, 540),
  (16,'오랑대',          'Orangdae',               'view',    ARRAY['전망','일출','해안'],       35.2127, 129.2270, 4.5, 720),
  (16,'시랑대',          'Sirangdae',              'view',    ARRAY['전망','해안','석양'],       35.1938, 129.2256, 4.6, 980),
  (16,'정관박물관',      'Jeonggwan Museum',       'culture', ARRAY['박물관','역사','체험'],     35.3267, 129.1745, 4.3, 380),
  (16,'장안사',          'Jangansa Temple',        'history', ARRAY['절','역사','자연'],         35.3486, 129.2275, 4.5, 720),
  (16,'칠암포구',        'Chilam Port',            'food',    ARRAY['포구','수산','회'],         35.3074, 129.2557, 4.4, 540),
  (16,'대변항',          'Daebyeon Port',          'food',    ARRAY['포구','수산','멸치'],       35.2245, 129.2245, 4.5, 1240),
  (16,'아홉산숲',        'Ahopsan Forest',         'nature',  ARRAY['대나무숲','자연','산책'],   35.3115, 129.1832, 4.6, 980),
  (16,'국립부산과학관',  'Busan Science Museum',   'culture', ARRAY['과학관','체험','가족'],     35.3267, 129.1742, 4.5, 1820)
on conflict do nothing;

-- ────────────────────────────────────────
-- districts.total_spots 자동 동기화
-- ────────────────────────────────────────
update public.districts d
   set total_spots = (select count(*) from public.spots s where s.district_id = d.id);

-- ────────────────────────────────────────
-- RLS — 모두 SELECT, 수정은 service_role
-- ────────────────────────────────────────
alter table public.spots enable row level security;

drop policy if exists "spots_select_all" on public.spots;
create policy "spots_select_all"
  on public.spots for select
  using (is_active = true);
