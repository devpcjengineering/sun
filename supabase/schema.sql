-- SUNNAKHON GROUP — Supabase schema
-- วิธีใช้: Supabase Dashboard > SQL Editor > วางทั้งไฟล์แล้วกด Run (รันซ้ำได้)
-- แก้อีเมลแอดมินคนแรกที่บรรทัด "insert into public.admins" ก่อนรัน

create extension if not exists "pgcrypto";

-- ───────── admins (อีเมลที่ได้สิทธิ์เข้าระบบจัดการเว็บไซต์) ─────────
-- role: admin = ดูแลทุกอย่าง · dev = ทีมพัฒนา (สิทธิ์เท่า admin) · staff = จัดการเนื้อหาเท่านั้น
create table if not exists public.admins (
  email text primary key,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);
alter table public.admins add column if not exists role text not null default 'admin';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'admins_role_check') then
    alter table public.admins add constraint admins_role_check check (role in ('admin','staff','dev'));
  end if;
end $$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  -- ผู้ดูแลต้องล็อกอินผ่าน Google เท่านั้น (อีเมลยืนยันแล้ว) — บัญชีอีเมล/รหัสผ่านที่ใช้อีเมลเดียวกันจะไม่ได้สิทธิ์
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'provider', '') = 'google'
     and exists (
       select 1 from public.admins
       where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
     );
$$;

-- ตำแหน่งของผู้ใช้ที่ล็อกอินอยู่ (null ถ้าไม่ใช่ผู้ดูแล)
create or replace function public.admin_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.admins
  where coalesce(auth.jwt() -> 'app_metadata' ->> 'provider', '') = 'google'
    and lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  limit 1;
$$;

-- admin / dev เท่านั้นที่จัดการผู้ดูแลและตั้งค่าเว็บไซต์ได้ (staff จัดการเนื้อหาอย่างเดียว)
create or replace function public.can_manage()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.admin_role() in ('admin','dev'), false);
$$;

-- ───────── helper: updated_at ─────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

-- ───────── site_settings (แถวเดียว id = 1) ─────────
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  site_name text not null default 'SUNNAKHON GROUP',
  hero_eyebrow text not null default '#teamsunnakhon',
  hero_title text not null default 'จัด Event, Live Commerce และ Production ครบวงจร จบในที่เดียว',
  hero_subtitle text not null default 'เนรมิตงานประกวด คอนเสิร์ต งานนักศึกษา และไลฟ์สดขายสินค้าให้ปัง พร้อมบริการวิดีโอโปรดักชัน ตัดต่อ และออกแบบกราฟิก/Motion Graphics ทุกรูปแบบ การันตีผลงานด้วยประสบการณ์กว่า 4 ปี',
  hero_image_url text,
  hero_image_public_id text,
  why_title text not null default 'ทำไมต้อง #teamsunnakhon',
  why_text text not null default '"เพราะความต้องการของคุณ #teamsunnakhon ทำได้ทุกอย่าง" เราไม่ใช่แค่ออแกไนเซอร์ แต่เราคือ ''พาร์ทเนอร์'' ที่พร้อมเนรมิตทุกไอเดียของคุณให้เกิดขึ้นจริง ด้วยประสบการณ์ 4 ปี เราเข้าใจทุกมิติของการจัดงาน ทั้งอีเวนต์ออฟไลน์ ไลฟ์สด วิดีโอโปรดักชัน และงานออกแบบ... ให้เราดูแลจบ ครบในที่เดียว',
  stats jsonb not null default '[{"value":"4+","label":"ปีประสบการณ์"}]'::jsonb,
  cta_title text not null default 'พร้อมให้เราเนรมิตงานของคุณหรือยัง?',
  cta_text text not null default 'ทักมาคุยไอเดียกับทีมงานได้เลย ปรึกษาฟรี',
  phone text not null default '08-3974-4566',
  email text,
  line_id text not null default '@sunnakhon.org',
  line_url text,
  facebook_url text not null default 'https://www.facebook.com/sunnakhon.46/',
  instagram_url text,
  tiktok_url text,
  youtube_url text,
  address text,
  map_url text,
  seo_title text not null default 'SUNNAKHON GROUP | Event, Live Commerce & Production ครบวงจร',
  seo_description text not null default 'รับจัดงานประกวด คอนเสิร์ต งานนักศึกษา ไลฟ์สดขายสินค้า วิดีโอโปรดักชัน และกราฟิก/Motion Graphics ประสบการณ์กว่า 4 ปี',
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values (1) on conflict do nothing;

-- แถบสีดำหน้าแรก (Why Us): หัวข้อ/ข้อความ/ตัวอักษรวิ่ง/การ์ดความสามารถ แก้ได้จากระบบจัดการเว็บไซต์
alter table public.site_settings add column if not exists band_eyebrow text not null default 'Why Us';
alter table public.site_settings add column if not exists band_title text not null default '#teamsunnakhon ทำได้ทุกอย่าง';
alter table public.site_settings add column if not exists band_text text not null default 'เราไม่ใช่แค่ออแกไนเซอร์ แต่คือพาร์ทเนอร์ที่พร้อมเนรมิตทุกไอเดียของคุณให้เกิดขึ้นจริง จบครบในที่เดียว';
alter table public.site_settings add column if not exists ticker_items text[] not null
  default array['EVENT','LIVE COMMERCE','VIDEO PRODUCTION','GRAPHIC & MOTION','#TEAMSUNNAKHON'];
alter table public.site_settings add column if not exists capabilities jsonb not null default '[
  {"icon":"mic","title":"Event Organizer","text":"ประกวด คอนเสิร์ต งานนักศึกษา"},
  {"icon":"smartphone","title":"Live Commerce","text":"ไลฟ์สดขายสินค้าให้ปัง"},
  {"icon":"clapperboard","title":"Video Production","text":"ถ่ายทำ ตัดต่อ ทุกรูปแบบ"},
  {"icon":"palette","title":"Graphic & Motion","text":"ดีไซน์ที่สะกดทุกสายตา"}
]'::jsonb;

-- Google Analytics 4 Measurement ID (G-XXXXXXXXXX) — แก้ได้จากระบบจัดการเว็บไซต์ แท็บ SEO (ว่าง = ไม่โหลด GA)
alter table public.site_settings add column if not exists ga_id text;

-- ───────── services (บริการของเรา) ─────────
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle text,
  description text,
  icon text not null default 'sparkles',   -- ชื่อไอคอน lucide
  cover_url text,
  cover_public_id text,
  features text[] not null default '{}',
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ───────── posts (ผลงานของเรา / โพสต์) ─────────
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'work' check (kind in ('work','article')), -- work = ผลงาน, article = บทความ
  slug text unique not null,
  title text not null,
  excerpt text,
  content text,                              -- markdown
  cover_url text,
  cover_public_id text,
  gallery jsonb not null default '[]'::jsonb, -- [{url, public_id}]
  video_url text,
  category text not null default 'event',    -- event | live-commerce | video | graphic | other
  client_name text,
  tags text[] not null default '{}',
  featured boolean not null default false,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- สำหรับฐานข้อมูลที่สร้างตารางไว้ก่อนมีคอลัมน์ kind
alter table public.posts add column if not exists kind text not null default 'work';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'posts_kind_check') then
    alter table public.posts add constraint posts_kind_check check (kind in ('work','article'));
  end if;
end $$;
create index if not exists posts_pub_idx on public.posts (published, published_at desc);
create index if not exists posts_kind_idx on public.posts (kind, published, published_at desc);

-- ───────── clients (ลูกค้าที่เคยร่วมงาน / โลโก้วิ่ง) ─────────
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text not null,
  logo_public_id text,
  website_url text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- หน้าแยกของลูกค้า /customers/[slug]
alter table public.clients add column if not exists slug text;
alter table public.clients add column if not exists description text;
update public.clients
   set slug = coalesce(
         nullif(trim(both '-' from regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g')), ''),
         'c-' || substr(id::text, 1, 8)
       )
 where slug is null;
-- กันซ้ำ: ถ้าซ้ำให้ต่อท้ายด้วยรหัสสั้น
update public.clients c set slug = c.slug || '-' || substr(c.id::text, 1, 4)
 where exists (select 1 from public.clients d where d.slug = c.slug and d.id <> c.id and d.created_at < c.created_at);
create unique index if not exists clients_slug_key on public.clients (slug);

-- ───────── packages (แพ็กเกจ/ราคา) ─────────
create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price_text text not null default 'สอบถามราคา',
  price_note text,
  description text,
  features text[] not null default '{}',
  highlight boolean not null default false,
  cta_label text not null default 'ติดต่อเรา',
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ───────── testimonials (เสียงจากลูกค้า) ─────────
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text,
  content text not null,
  avatar_url text,
  avatar_public_id text,
  rating int not null default 5 check (rating between 1 and 5),
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ───────── inquiries (ข้อความจากฟอร์มติดต่อ) ─────────
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  email text,
  service text,
  message text not null,
  status text not null default 'new' check (status in ('new','read','done')),
  created_at timestamptz not null default now()
);

-- ลูกค้ามาจากไหน: บันทึกติดไปกับข้อความติดต่อ (source = google/facebook/direct/โดเมน, หน้าแรกที่เข้ามา)
alter table public.inquiries add column if not exists source text;
alter table public.inquiries add column if not exists referrer text;
alter table public.inquiries add column if not exists landing_path text;

-- ───────── page_views (สถิติเข้าชมเว็บไซต์ — เก็บเอง ไม่ใช้ cookie) ─────────
create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  path text not null,
  source text,            -- google / facebook / direct / โดเมนที่ลิงก์มา (null = คลิกภายในเว็บ)
  referrer text,          -- โดเมนของหน้าที่ลิงก์มา
  utm_medium text,
  utm_campaign text,
  country text,           -- รหัสประเทศจาก Vercel (TH, US, ...)
  device text not null default 'desktop' check (device in ('mobile','desktop')),
  visitor text            -- hash รายวันของ ip+ua (นับผู้เข้าชมไม่ซ้ำ ไม่ระบุตัวตน)
);
create index if not exists page_views_created_idx on public.page_views (created_at desc);

-- สรุปสถิติย้อนหลัง p_days วัน (เฉพาะแอดมิน) — คืน jsonb ก้อนเดียวให้หน้าระบบจัดการเว็บไซต์
create or replace function public.page_view_summary(p_days int default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  -- เวลาท้องถิ่นไทย (timestamp ไม่มี tz) ตั้งแต่ต้นวันแรกของช่วง
  since timestamp := date_trunc('day', now() at time zone 'Asia/Bangkok') - make_interval(days => greatest(p_days, 1) - 1);
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  with v as (
    select * from public.page_views
    where created_at >= since at time zone 'Asia/Bangkok'
  ),
  q as (
    select * from public.inquiries
    where created_at >= since at time zone 'Asia/Bangkok'
  )
  select jsonb_build_object(
    'days', greatest(p_days, 1),
    'views', (select count(*) from v),
    'visitors', (select count(distinct visitor) from v where visitor is not null),
    'inquiries', (select count(*) from q),
    'daily', (
      select coalesce(jsonb_agg(jsonb_build_object('day', d.day::date, 'views', coalesce(x.views, 0), 'visitors', coalesce(x.visitors, 0)) order by d.day), '[]'::jsonb)
      from generate_series(since::date, (now() at time zone 'Asia/Bangkok')::date, interval '1 day') as d(day)
      left join (
        select (created_at at time zone 'Asia/Bangkok')::date as day, count(*) as views, count(distinct visitor) as visitors
        from v group by 1
      ) x on x.day = d.day::date
    ),
    'pages', (
      select coalesce(jsonb_agg(jsonb_build_object('key', path, 'count', c) order by c desc), '[]'::jsonb)
      from (select path, count(*) as c from v group by path order by c desc limit 10) t
    ),
    'sources', (
      select coalesce(jsonb_agg(jsonb_build_object('key', source, 'count', c) order by c desc), '[]'::jsonb)
      from (select source, count(*) as c from v where source is not null group by source order by c desc limit 10) t
    ),
    'countries', (
      select coalesce(jsonb_agg(jsonb_build_object('key', country, 'count', c) order by c desc), '[]'::jsonb)
      from (select coalesce(country, '??') as country, count(*) as c from v group by 1 order by c desc limit 8) t
    ),
    'devices', (
      select coalesce(jsonb_agg(jsonb_build_object('key', device, 'count', c) order by c desc), '[]'::jsonb)
      from (select device, count(*) as c from v group by device) t
    ),
    'inquiry_sources', (
      select coalesce(jsonb_agg(jsonb_build_object('key', source, 'count', c) order by c desc), '[]'::jsonb)
      from (select coalesce(source, 'unknown') as source, count(*) as c from q group by 1 order by c desc limit 10) t
    )
  ) into result;

  return result;
end;
$$;

-- ลบข้อมูลเก่ากว่า 400 วัน (เรียกจากระบบจัดการเว็บไซต์)
create or replace function public.prune_page_views()
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.page_views where created_at < now() - interval '400 days' and public.is_admin();
$$;

-- triggers updated_at
do $$
declare t text;
begin
  foreach t in array array['site_settings','services','posts','packages'] loop
    execute format('drop trigger if exists trg_%1$s_updated on public.%1$s', t);
    execute format('create trigger trg_%1$s_updated before update on public.%1$s for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ───────── Row Level Security ─────────
alter table public.admins        enable row level security;
alter table public.site_settings enable row level security;
alter table public.services      enable row level security;
alter table public.posts         enable row level security;
alter table public.clients       enable row level security;
alter table public.packages      enable row level security;
alter table public.testimonials  enable row level security;
alter table public.inquiries     enable row level security;
alter table public.page_views    enable row level security;

-- admins: เฉพาะแอดมินเท่านั้น
drop policy if exists admins_all on public.admins;
drop policy if exists admins_read on public.admins;
drop policy if exists admins_write on public.admins;
create policy admins_read  on public.admins for select using (public.is_admin());
create policy admins_write on public.admins for all using (public.can_manage()) with check (public.can_manage());

-- site_settings: ทุกคนอ่านได้ / แอดมินแก้ได้
drop policy if exists settings_read on public.site_settings;
drop policy if exists settings_write on public.site_settings;
create policy settings_read  on public.site_settings for select using (true);
create policy settings_write on public.site_settings for all using (public.can_manage()) with check (public.can_manage());

-- ตารางเนื้อหา: อ่านได้เฉพาะที่ published (แอดมินอ่านได้ทั้งหมด) / แอดมินเขียนได้
do $$
declare t text;
begin
  foreach t in array array['services','posts','clients','packages','testimonials'] loop
    execute format('drop policy if exists %1$s_read on public.%1$s', t);
    execute format('drop policy if exists %1$s_write on public.%1$s', t);
    execute format('create policy %1$s_read on public.%1$s for select using (published or public.is_admin())', t);
    execute format('create policy %1$s_write on public.%1$s for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- inquiries: ใครก็ส่งฟอร์มได้ / แอดมินเท่านั้นที่อ่าน-แก้-ลบ
drop policy if exists inquiries_insert on public.inquiries;
drop policy if exists inquiries_admin on public.inquiries;
create policy inquiries_insert on public.inquiries for insert with check (
  length(name) between 1 and 200 and length(message) between 1 and 5000
  and coalesce(length(source), 0) <= 100 and coalesce(length(referrer), 0) <= 1000 and coalesce(length(landing_path), 0) <= 300
);
create policy inquiries_admin on public.inquiries for all using (public.is_admin()) with check (public.is_admin());

-- page_views: เว็บบันทึกได้ (ผ่าน /api/track) / แอดมินอ่าน-ลบได้
drop policy if exists page_views_insert on public.page_views;
drop policy if exists page_views_admin on public.page_views;
create policy page_views_insert on public.page_views for insert with check (
  length(path) between 1 and 300
  and coalesce(length(source), 0) <= 100 and coalesce(length(referrer), 0) <= 200
  and coalesce(length(utm_medium), 0) <= 100 and coalesce(length(utm_campaign), 0) <= 100
  and coalesce(length(country), 0) <= 2 and coalesce(length(visitor), 0) <= 64
);
create policy page_views_admin on public.page_views for all using (public.is_admin()) with check (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.site_settings, public.services, public.posts, public.clients, public.packages, public.testimonials to anon, authenticated;
grant insert on public.inquiries, public.page_views to anon, authenticated;
grant execute on function public.page_view_summary(int), public.prune_page_views() to authenticated;
grant all on all tables in schema public to authenticated;

-- ───────── Seed ─────────
-- ผู้ดูแลระบบ (เพิ่ม/แก้ตำแหน่งเพิ่มได้ที่ระบบจัดการเว็บไซต์ เมนู ผู้ดูแลระบบ)
insert into public.admins (email, role) values ('kunkorn.forwork@gmail.com', 'admin') on conflict (email) do nothing;

insert into public.services (slug, title, subtitle, description, icon, features, sort_order) values
 ('event-organizer', 'Event Organizer', 'รับจัดงานอีเวนต์ครบวงจร',
  'เนรมิตงานให้ปังทุกสเกล! ทั้งงานประกวดนางงาม คอนเสิร์ต และงานนักศึกษา พร้อมบริการจัดหา Supplier และดีลสปอนเซอร์ให้แบบเบ็ดเสร็จ',
  'mic', array['งานประกวดนางงาม','คอนเสิร์ต','งานนักศึกษา','จัดหา Supplier','ดีลสปอนเซอร์'], 1),
 ('live-commerce', 'Live Commerce', 'ไลฟ์สดขายสินค้า',
  'เปลี่ยนผู้ชมให้เป็นผู้ซื้อ! บริการไลฟ์สดแบบเรียลไทม์ ผสานความบันเทิงเข้ากับการขายออนไลน์ ดึงดูดสายตาและดันยอดขายให้พุ่งกระฉูด',
  'smartphone', array['ไลฟ์สดแบบเรียลไทม์','ผสานความบันเทิงกับการขาย','ดันยอดขายออนไลน์'], 2),
 ('video-production', 'Video Production', 'โปรดักชันและตัดต่อวิดีโอ',
  'สร้างสรรค์งานวิดีโอคุณภาพสูง รับถ่ายทำและตัดต่อวิดีโอทุกรูปแบบ เล่าเรื่องราวของคุณให้น่าสนใจและดูเป็นมืออาชีพ',
  'clapperboard', array['ถ่ายทำวิดีโอ','ตัดต่อวิดีโอ','เล่าเรื่องแบบมืออาชีพ'], 3),
 ('graphic-motion-design', 'Graphic & Motion Design', 'ออกแบบกราฟิก',
  'สะกดทุกสายตาด้วยงานดีไซน์ รับออกแบบกราฟิกทุกชนิด รวมถึง Motion Graphics ภาพเคลื่อนไหวสุดล้ำ ที่จะทำให้แบรนด์ของคุณโดดเด่น',
  'palette', array['ออกแบบกราฟิกทุกชนิด','Motion Graphics','Brand Identity'], 4)
on conflict (slug) do nothing;

insert into public.packages (name, price_text, price_note, description, features, highlight, sort_order)
select * from (values
 ('Event Package', 'สอบถามราคา', 'ตามขนาดและรูปแบบงาน', 'จัดงานครบวงจรตั้งแต่คอนเซ็ปต์ถึงวันงานจริง', array['วางคอนเซ็ปต์และแผนงาน','จัดหา Supplier และสถานที่','ทีมงานดูแลหน้างาน'], false, 1),
 ('Live Commerce Package', 'สอบถามราคา', 'รายเดือน / รายครั้ง', 'ทีมไลฟ์สดพร้อมสตูดิโอและอุปกรณ์', array['พิธีกร/แอดมินไลฟ์','อุปกรณ์และสตูดิโอ','รายงานสรุปผล'], true, 2),
 ('Production Package', 'สอบถามราคา', 'ตามจำนวนชิ้นงาน', 'ถ่ายทำ ตัดต่อ และออกแบบกราฟิก/Motion', array['ถ่ายทำและตัดต่อวิดีโอ','กราฟิกและ Motion Graphics','แก้ไขงานตามตกลง'], false, 3)
) as v(name, price_text, price_note, description, features, highlight, sort_order)
where not exists (select 1 from public.packages);
