-- Buat kolom tambahan (jalankan di Supabase SQL editor)
alter table produk add column if not exists image_updated_at timestamptz;
alter table produk add column if not exists stock_status text;
alter table produk add column if not exists is_active boolean default true;
alter table produk add column if not exists updated_at timestamptz default now();
alter table produk add column if not exists specs jsonb default '[]'::jsonb;
alter table produk add column if not exists fungsi text;
alter table produk add column if not exists wireframe_kind text;
alter table produk add column if not exists related_ids jsonb default '[]'::jsonb;
alter table produk add column if not exists tier_prices jsonb;
alter table produk add column if not exists spec text;
alter table store add column if not exists cover_url text;
alter table store add column if not exists gallery_urls jsonb default '[]'::jsonb;

-- Bucket public (buat via Storage UI atau SQL)
insert into storage.buckets (id, name, public)
values ('bangunrencana-images', 'bangunrencana-images', true)
on conflict (id) do nothing;

-- Policy: public read
create policy "Public read images"
on storage.objects for select
using (bucket_id = 'bangunrencana-images');

-- Policy: anon tidak boleh insert/update/delete (serverless pakai service role)
-- (Tidak perlu policy; service role bypass RLS.)
