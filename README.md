# Toko Harun Jaya — BangunRencana

## Apa itu
**Toko Harun Jaya** adalah toko bahan bangunan di Jl. Jatinom KM 1, Klaten, Jawa Tengah.  
**BangunRencana** adalah kalkulator material & asisten perencanaan renovasi untuk pelanggan toko tersebut—bukan marketplace dan bukan sekadar katalog.

## Masalah & Discovery Singkat
Pelanggan rumahan sering tidak tahu berapa banyak material yang dibutuhkan untuk renovasi kecil. Akibatnya beli berlebih (boros) atau kurang (bolak-balik ke toko), dan pemilik toko kewalahan menjawab pertanyaan berulang via WhatsApp.

- **JTBD:** Saat merencanakan renovasi kecil, pelanggan ingin tahu kebutuhan material & estimasi biaya tanpa paham istilah teknis, agar bisa memesan ke Toko Harun Jaya dengan yakin.
- **HMW:** *How might we membantu pemilik rumah awam di sekitar Jatinom/Klaten menghitung kebutuhan material dan estimasi biaya secara cepat dan terarah tanpa terhambat istilah teknis?*
- Detail proses discovery, divergensi ide, pre-mortem, dan daftar **Not Doing** ada di [`DISCOVERY.md`](./DISCOVERY.md).

## Solusi & Fitur Inti
- **Kalkulator deterministik** untuk Keramik Lantai, Pengecatan, dan Pasangan Bata: multi-bidang, cutout pintu/jendela, aturan pembulatan & waste eksplisit.
- **Visualisasi SVG murni** (denah 2D & isometrik) dengan interaksi ukuran—tanpa Three.js.
- **Nota fisik** + **Mode Awam / Mode Tukang** (menampilkan rumus, koefisien, asumsi `draft`), salin, cetak (Nota/Work Order/Checklist), dan kirim WhatsApp.
- **AI Advisor (single-turn):** hanya mengekstrak niat bahasa alami ke parameter ukuran; angka dihitung JavaScript; selalu ada fallback form manual.
- **Katalog etalase compact + keranjang + tanya produk via WA**.
- **Admin `/admin`:** ringkasan aktivitas, kelola produk (CRUD), upload foto, ubah harga/status & info toko; dilengkapi fallback **Mode Demo** (localStorage) bila backend gagal.

Harga yang ditampilkan adalah **simulasi**. Harga final & ongkir dikonfirmasi toko via WhatsApp.

## Prinsip Desain (Anti-AI-Slop)
- *Tactile Blueprint*: kertas `#F6F4EE`, safety orange `#F97316`, border 1px, `rounded-lg`, `tabular-nums`, monospace untuk angka teknis. Tanpa gradient ungu, glassmorphism, blob, emoji icon, atau shadow besar.
- Fokus pada **satu interaksi kuat** (denah SVG live/draw-on + nota fisik) alih-alih banyak efek dekoratif.
- Prinsip produk: **AI memahami niat, kode menghitung deterministik, SVG memvisualisasikan.**

## Stack & Arsitektur
- Frontend: React 18 + TypeScript (strict) + Vite + Tailwind CSS 3 + Lucide.
- Backend: Vercel Serverless Functions (`/api/*`).
- Database & Storage: Supabase (`produk`, `store`, `log_kalkulator`, bucket gambar) dengan RLS.
- Perhitungan material: deterministik di browser (`src/calculations/`), bukan AI.
- AI (Gemini): server-side proxy, hanya ekstraksi niat; tidak menghitung material/harga.
- Visualisasi: SVG murni; tanpa Three.js.
- Fallback: Mode Demo (localStorage) bila Supabase/API gagal.

## Cara Run Lokal
```bash
npm install
cp .env.example .env.local
# isi variabel lingkungan
npm run dev
```
Buka `http://127.0.0.1:5173`.

## Env Vars (tanpa isi asli)
Client-safe (`VITE_`):
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Server-only (TANPA `VITE_`):
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY`
- `GEMINI_MODEL` (opsional; gunakan model valid seperti `gemini-2.0-flash`)
- `ADMIN_PASSWORD`

Jangan commit nilai asli. Kunci server tidak boleh berawalan `VITE_`.

## Deploy ke Vercel
1. Push repo ke GitHub, lalu import di Vercel (Framework Preset: **Vite**).
2. Isi **Environment Variables** di *Project → Settings → Environment Variables* untuk **Production** (dan Preview/Development):
   - Client (`VITE_`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
   - Server-only: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD`, `GEMINI_API_KEY`, `GEMINI_MODEL`
3. Pastikan folder `api/` ada di root repo agar terdeteksi sebagai Vercel Serverless Functions.
4. Pastikan `vercel.json` tidak menelan rute `/api/*`:
```json
{
  "rewrites": [
    { "source": "/admin", "destination": "/index.html" },
    { "source": "/((?!api/).*)", "destination": "/index.html" }
  ]
}
```
5. Setelah mengubah Environment Variables, lakukan **Redeploy** (build Vite membaca `VITE_*` saat build).
6. Uji di URL Production `https://<project>.vercel.app`:
   - `/admin` → login → request `/api/admin-stats` harus mengembalikan JSON (bukan HTML).
   - Bila Supabase/Gemini gagal, aplikasi tetap berjalan memakai fallback Mode Demo.

## Batasan Jujur
- Harga produk adalah simulasi/demo, bukan harga final toko.
- Rumus perhitungan material berstatus `draft` (belum divalidasi tukang).
- AI hanya mengekstrak niat; tidak menghitung material/harga.
- Belum diuji di HP fisik, printer fisik, dan pembaca layar sungguhan.
- Ongkir hanya estimasi, dikonfirmasi via WhatsApp.
- Fitur yang sengaja tidak dibuat (Three.js, payment gateway, auth pelanggan kompleks, stok real-time, multi-bahasa, chatbot multi-turn) beserta alasannya tercatat di [`DISCOVERY.md`](./DISCOVERY.md).

## Dokumentasi
- [`DISCOVERY.md`](./DISCOVERY.md) — JTBD, HMW, divergensi, pre-mortem, MVP & Not Doing.
- [`docs/PRD.md`](./docs/PRD.md) — Product Requirements Document.
- [`docs/RUMUS.md`](./docs/RUMUS.md) — formula & asumsi perhitungan draft.
- [`docs/PRODUK.md`](./docs/PRODUK.md) — daftar produk & data simulasi.
- [`docs/TEST_CASES.md`](./docs/TEST_CASES.md) — skenario pengujian.
- [`docs/PROMPT_LOG.md`](./docs/PROMPT_LOG.md) — jejak Vibe Coding & keputusan desain.
- [`docs/DEMO_SCRIPT.md`](./docs/DEMO_SCRIPT.md) — skrip demo 5 menit & Q&A.