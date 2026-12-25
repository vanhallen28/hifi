-- ============================================================
--  hifi — internetbandung.com
--  MODUL IKLAN & ADS + hak akses MASTER (master@hifi.com)
--  Jalankan sekali di Supabase -> SQL Editor. Aman diulang (idempotent).
--
--  Aturan akses (berbasis email):
--   - master@hifi.com  : akses penuh + modul Iklan & Ads
--   - email lain (mis. admin@hifi.com) : admin biasa, TIDAK bisa
--     membaca / mengubah data iklan (ditegakkan oleh RLS di bawah)
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- 1) ad_settings — pusat Pixel & Tag (1 baris, id = 1)
--    Dibaca publik (agar pixel/tag terpasang di situs),
--    hanya master yang boleh mengubah.
-- ------------------------------------------------------------
create table if not exists public.ad_settings (
  id                int primary key default 1,
  ga4_id            text default '',   -- Google Analytics 4 (G-XXXX)
  google_ads_id     text default '',   -- Google Ads (AW-XXXX)
  google_ads_label  text default '',   -- label konversi (opsional)
  meta_pixel        text default '',   -- Meta/Facebook Pixel ID
  gtm_id            text default '',   -- Google Tag Manager (GTM-XXXX)
  tiktok_pixel      text default '',   -- TikTok Pixel ID
  updated_at        timestamptz default now(),
  constraint ad_settings_single check (id = 1)
);

insert into public.ad_settings (id, ga4_id)
values (1, 'G-MGTZHHGK36')
on conflict (id) do nothing;

-- ------------------------------------------------------------
-- 2) ad_campaigns — pencatat kampanye iklan (master only)
-- ------------------------------------------------------------
create table if not exists public.ad_campaigns (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  platform      text not null default 'google',  -- google | meta | tiktok | lainnya
  name          text not null default 'Kampanye baru',
  status        text not null default 'draft',    -- draft | aktif | jeda | selesai
  objective     text default '',
  budget        numeric default 0,
  spend         numeric default 0,
  start_date    date,
  end_date      date,
  landing_url   text default 'https://www.internetbandung.com',
  utm_source    text default '',
  utm_medium    text default '',
  utm_campaign  text default '',
  utm_content   text default '',
  notes         text default ''
);
create index if not exists ad_campaigns_created_idx on public.ad_campaigns (created_at desc);

-- ------------------------------------------------------------
-- 3) events.utm — atribusi kampanye (opsional, aman jika events ada)
-- ------------------------------------------------------------
do $$
begin
  if exists (select 1 from information_schema.tables
             where table_schema = 'public' and table_name = 'events') then
    alter table public.events add column if not exists utm text;
  end if;
end $$;

-- ------------------------------------------------------------
-- 4) ROW LEVEL SECURITY
-- ------------------------------------------------------------
alter table public.ad_settings  enable row level security;
alter table public.ad_campaigns enable row level security;

-- ad_settings: publik boleh BACA; hanya master boleh TULIS
drop policy if exists "ad_settings read public"   on public.ad_settings;
drop policy if exists "ad_settings insert master" on public.ad_settings;
drop policy if exists "ad_settings update master" on public.ad_settings;
create policy "ad_settings read public" on public.ad_settings
  for select using (true);
create policy "ad_settings insert master" on public.ad_settings
  for insert to authenticated
  with check ((auth.jwt() ->> 'email') = 'master@hifi.com');
create policy "ad_settings update master" on public.ad_settings
  for update to authenticated
  using ((auth.jwt() ->> 'email') = 'master@hifi.com')
  with check ((auth.jwt() ->> 'email') = 'master@hifi.com');

-- ad_campaigns: HANYA master (baca & tulis). Admin tidak bisa apa-apa.
drop policy if exists "ad_campaigns master all" on public.ad_campaigns;
create policy "ad_campaigns master all" on public.ad_campaigns
  for all to authenticated
  using ((auth.jwt() ->> 'email') = 'master@hifi.com')
  with check ((auth.jwt() ->> 'email') = 'master@hifi.com');

-- ------------------------------------------------------------
-- 5) Realtime (opsional)
-- ------------------------------------------------------------
do $$
begin
  begin alter publication supabase_realtime add table public.ad_settings;  exception when others then null; end;
  begin alter publication supabase_realtime add table public.ad_campaigns; exception when others then null; end;
end $$;

-- ============================================================
--  SELESAI.
--  Langkah akun (di luar SQL ini):
--   Supabase -> Authentication -> Users -> Add user
--     email: master@hifi.com  (password pilihanmu, centang auto-confirm)
--   Akun admin yang sudah ada tetap jadi "admin biasa" (tanpa modul Ads).
--   Mau akun admin khusus? Add user lagi, mis. admin@hifi.com.
-- ============================================================
