-- ============================================================
-- BangunRencana — Supabase init migration
-- Tahap 1: schema + RLS + seed (produk, store)
-- Cara pakai:
--   1. Buat project Supabase baru (https://supabase.com).
--   2. Buka SQL Editor → paste seluruh isi file ini → Run.
--   Atau pakai Supabase CLI: `supabase db push` setelah `supabase init`.
-- ============================================================

-- ---------- TABEL: produk ----------
create table if not exists public.produk (
  id text primary key,
  name text not null,
  category text not null,
  unit text not null,
  price numeric not null,
  price_status text not null check (price_status in ('confirmed', 'simulation', 'unavailable')),
  description text,
  image_url text,
  tier_prices jsonb,
  updated_at timestamptz not null default now()
);

-- ---------- TABEL: store ----------
create table if not exists public.store (
  id text primary key default 'harun-jaya',
  name text not null,
  address text not null,
  whatsapp text not null,
  hours text not null,
  area text not null,
  maps_url text not null,
  updated_at timestamptz not null default now()
);

-- ---------- TABEL: log_kalkulator ----------
create table if not exists public.log_kalkulator (
  id uuid primary key default gen_random_uuid(),
  job_type text check (job_type in ('keramik_lantai', 'pengecatan', 'pasangan_bata')),
  mode text check (mode in ('hitung', 'budget')),
  areas jsonb not null,
  cutout jsonb,
  tier text check (tier in ('hemat', 'standar', 'premium')),
  budget_max numeric,
  total_estimate numeric not null,
  created_at timestamptz not null default now()
);

-- ---------- RLS ----------
alter table public.produk enable row level security;
alter table public.store enable row level security;
alter table public.log_kalkulator enable row level security;

-- produk: anon/authenticated boleh SELECT, tidak ada write
drop policy if exists "produk_select_anon" on public.produk;
create policy "produk_select_anon"
  on public.produk for select
  to anon, authenticated
  using (true);

-- store: anon/authenticated boleh SELECT, tidak ada write
drop policy if exists "store_select_anon" on public.store;
create policy "store_select_anon"
  on public.store for select
  to anon, authenticated
  using (true);

-- log_kalkulator: tidak ada policy → deny untuk anon/authenticated.
-- Insert hanya via serverless /api/log memakai service_role (bypass RLS).
-- Beri hak akses eksplisit ke service_role (bypass RLS tetap perlu GRANT).
grant select, insert on public.log_kalkulator to service_role;
grant select, insert, update, delete on public.produk to service_role;
grant select on public.produk to anon, authenticated;
grant select on public.store to anon, authenticated, service_role;
grant insert, update, delete on public.store to service_role;

-- ---------- SEED: produk (15 item, semua price_status = 'simulation') ----------
insert into public.produk (id, name, category, unit, price, price_status, description) values
  ('P-01', 'Semen Gresik 40 kg', 'Semen', 'sak', 52000, 'simulation', 'Semen Portland 40 kg'),
  ('P-02', 'Semen Tiga Roda 40 kg', 'Semen', 'sak', 49000, 'simulation', 'Semen Portland 40 kg'),
  ('P-03', 'Pasir Pasang', 'Agregat', 'm³', 250000, 'simulation', 'Pasir untuk adukan'),
  ('P-04', 'Bata Merah', 'Bata', 'buah', 900, 'simulation', 'Bata merah press'),
  ('P-05', 'Keramik 40×40 cm', 'Keramik', 'dus', 65000, 'simulation', 'Isi 6 keping per dus (1.44 m²)'),
  ('P-06', 'Cat Vinilex 5 kg', 'Cat', 'kaleng', 135000, 'simulation', 'Cat interior, coverage ~10 m²/L'),
  ('P-07', 'Cat Interior 5 kg', 'Cat', 'kaleng', 110000, 'simulation', 'Cat interior ekonomis'),
  ('P-08', 'Semen Perekat Keramik', 'Perekat', 'sak', 55000, 'simulation', 'Perekat keramik 40 kg'),
  ('P-09', 'Nat Keramik', 'Perekat', 'kemasan', 25000, 'simulation', 'Nat keramik 1 kg'),
  ('P-10', 'Pasir Beton', 'Agregat', 'm³', 270000, 'simulation', 'Pasir untuk cor'),
  ('P-11', 'Batu Split', 'Agregat', 'm³', 300000, 'simulation', 'Batu split 1-2 cm'),
  ('P-12', 'Besi Beton 8 mm', 'Besi', 'batang', 45000, 'simulation', 'Besi beton 8mm, 12m'),
  ('P-13', 'Besi Beton 10 mm', 'Besi', 'batang', 68000, 'simulation', 'Besi beton 10mm, 12m'),
  ('P-14', 'Pipa PVC 3 inch', 'Plumbing', 'batang', 35000, 'simulation', 'Pipa PVC 3 inch, 4m'),
  ('P-15', 'Kran Air', 'Plumbing', 'buah', 30000, 'simulation', 'Kran air standar')
on conflict (id) do nothing;

-- ---------- SEED: store ----------
insert into public.store (id, name, address, whatsapp, hours, area, maps_url) values
  ('harun-jaya', 'Toko Harun Jaya', 'Jl. Jatinom KM 1, Klaten, Jawa Tengah', '6281234567890', '08.00–17.00 WIB', 'Klaten dan sekitar', 'https://maps.google.com/?q=Toko+Harun+Jaya+Jatinom+Klaten')
on conflict (id) do nothing;
