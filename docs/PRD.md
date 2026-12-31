# PRD — BangunRencana

> **Catatan Revisi (Final v8–v9):** Dokumen ini adalah baseline MVP awal (v1–v4). Implementasi final menambahkan: Supabase (`produk`, `store`, `log_kalkulator`, bucket gambar) + RLS, Vercel Serverless Functions (`/api/*`), Admin `/admin` (password gate server-side, CRUD produk + soft delete, upload foto, info toko) dengan fallback Mode Demo (localStorage), kalkulator 4 sisi dinding + cutout pintu/jendela + multi-bidang (1–4) + budget-first + waste slider + tier perbandingan, serta branding **Toko Harun Jaya** sebagai identitas utama dan **BangunRencana** sebagai nama alat. Lihat `docs/RUMUS.md` dan `docs/PROMPT_LOG.md` untuk detail final.

## 1. Ringkasan

BangunRencana adalah landing page + kalkulator material untuk **Toko Harun Jaya**, toko bangunan UMKM di Jl. Jatinom KM 1, Klaten, Jawa Tengah.

Tagline: *Rencanakan renovasi, hitung materialnya, kirim ke toko.*

## 2. Masalah

Pemilik rumah di Klaten dan sekitar yang mau renovasi kecil bingung menghitung kebutuhan material. Mereka harus chat berulang kali ke pemilik toko untuk tahu berapa dus keramik, berapa kaleng cat, atau berapa bata yang perlu dibeli.

**Jobs To Be Done:**
When I mau renovasi kecil di rumah, I want to tahu jumlah material dan perkiraan biaya tanpa harus tanya berulang, so I can langsung memesan ke toko dengan daftar yang jelas.

**How might we** membantu pemilik rumah di Klaten mendapatkan daftar material yang masuk akal untuk renovasi kecil tanpa harus menghitung sendiri atau chat berulang ke toko?

## 3. Pengguna

- Pemilik rumah di Klaten dan sekitar, renovasi skala kecil (kamar mandi, kamar, dinding).
- Pemilik toko (Toko Harun Jaya) yang menerima pesan WhatsApp berisi daftar belanja yang rapi dan dapat mengelola katalog/harga/foto.

## 4. Alur utama

`Pilih pekerjaan → Input dimensi (1–4 bidang + cutout pintu/jendela) → Hitung → Lihat nota → Kirim WhatsApp`

3 jenis pekerjaan:
1. **Keramik lantai** — keramik, semen perekat, nat.
2. **Pengecatan dinding** — cat interior 2 lapis.
3. **Pasangan bata** — bata merah (atau hebel), semen, pasir pasang.

## 5. Prinsip produk

- **AI tidak menghitung.** AI (Gemini) hanya membaca cerita pelanggan dan mengisi parameter ukuran. Semua hitungan dilakukan JavaScript di `engine.ts` / `luas.ts`.
- **Jujur soal angka.** Semua rumus berlabel `draft`, harga berlabel `simulasi`, katalog tanpa foto palsu.
- **Satu jalur keluar:** WhatsApp toko, dengan pesan yang sudah terformat.

## 6. Cakupan MVP (baseline awal)

- Landing page: Navbar, Hero (dengan contoh nota), Cara Kerja, Kalkulator, Katalog, Info Toko, Footer.
- Wizard 3 langkah: pilih pekerjaan → input ukuran → hasil berupa nota.
- Quick preset: Kamar Mandi 2×2, Cat Kamar 3×4, Dinding 3×4.
- Validasi input (kosong, negatif, nol, bukan angka, > 200 m).
- Mode Tukang: tampilkan rumus, asumsi lengkap, status validasi `draft`.
- Tombol: Kirim ke WhatsApp, Salin Daftar, Cetak Nota, Hitung Ulang, Ubah ukuran.
- Permalink `?job=keramik|cat|bata&p=&l=&t=&tier=&pintu=&jendela=` dan localStorage.
- Katalog 15 produk dengan filter kategori.
- AI Advisor opsional (`POST /api/advisor`) dengan fallback ke form manual.
- PWA tidak termasuk.

### Not Doing (pada MVP awal — sebagian ditambahkan di v8–v9)
- Akun pelanggan/login: tidak perlu untuk alur hitung lalu kirim WA *(admin toko di v8–v9 memakai password gate server-side, bukan akun pelanggan)*.
- Pembayaran online: transaksi tetap di toko/WA.
- Harga real-time: harga masih simulasi sampai wawancara pemilik toko.
- Foto produk: pada MVP awal memakai wireframe SVG; v9 menambahkan upload foto manual via `/admin` dengan fallback wireframe.
- Framework berat (Framer Motion, Redux, React Router, UI kit): satu halaman, state cukup `useReducer`.

## 7. Arsitektur teknis (final)

- Vite 5 + React 18 + TypeScript strict, Tailwind CSS 3.4, Lucide React, Vitest.
- Path alias `@/` → `src/`.
- `src/formulas/registry.ts` — registry rumus (7 rumus, status `draft`).
- `src/calculations/engine.ts` + `luas.ts` + `budget.ts` — mesin hitung deterministik (dinding 4 sisi `2×(p+l)×t`, cutout pintu 1,8 m² & jendela 1,2 m², multi-bidang 1–4, waste 0–10% khusus keramik/bata, tier Hemat/Standar/Premium, swap hebel P-16).
- `src/features/calculator/` — wizard (`reducer.ts`, `validation.ts`, `RoomPlanSvg.tsx`, `BudgetMode.tsx`, komponen).
- `src/utils/` — format, permalink, storage, katalog, history, notaPng, clipboard.
- `src/services/` — `produk.ts`, `store.ts`, `formulas.ts`, `log.ts` (siap Supabase, fallback dummy).
- Backend: Vercel Serverless Functions `api/advisor.ts`, `api/log.ts`, `api/admin-stats.ts`, `api/admin-products.ts`, `api/admin-store.ts`, `api/admin-upload.ts`, `api/admin-delete-image.ts`.
- Database/Storage: Supabase (`produk`, `store`, `log_kalkulator`, bucket `bangunrencana-images`) dengan RLS (anon hanya SELECT produk/store; log_kalkulator deny-all untuk anon; write via service role di server).
- Admin `/admin`: password gate server-side (`ADMIN_PASSWORD`), ringkasan agregat, CRUD produk + soft delete (`is_active`), upload foto, info toko; fallback Mode Demo (`localStorage`).

### 7.7 AI Advisor (`/api/advisor`)

- Vercel Serverless Function (`api/advisor.ts`), metode POST, body `{ "prompt": "..." }`.
- Env: `GEMINI_API_KEY` (bukan `VITE_`), `GEMINI_MODEL` (opsional/configurable).
- Prompt meminta JSON terstruktur: `{ job_type, areas: [{p,l,t?}], cutout: {pintu,jendela}, confidence, needs_more_info, missing_fields }` dan melarang AI menghitung material/harga.
- Timeout 5 detik, error `{ error, fallback: "manual_form" }` status 500.
- Klien (`AdvisorBox.tsx`) memvalidasi angka (0 < x ≤ 200) dan mengisi form otomatis; pengguna tetap menekan **Hitung**.
- Bila API gagal/timeout/tanpa kunci: tampil pesan ramah, form manual tetap jalan.

## 8. Design system

- Palet: `#F97316` (primary), `#EA580C` (primary-600), `#1F2937` (dark), `#374151` (body), `#6B7280` (muted), `#E5E7EB` (line), `#F6F4EE`/`#FAFAF9` (paper/background), `#25D366` (WA), `#DC2626` (error).
- Font: Plus Jakarta Sans (heading 600/700), Inter (body 400/500), monospace untuk angka teknis.
- Ide visual: **Tactile Blueprint** — dot grid di hero, stripe diagonal oranye-hitam sebagai divider, nomor langkah monospace besar, border 1px, `rounded-lg`, `tabular-nums` untuk harga, perforasi/stempel nota, registration marks.
- Kontras: teks tombol oranye memakai `text-dark` di atas `bg-primary`; tombol WA memakai `text-dark` di atas `#25D366`; teks kecil tidak memakai oranye di atas putih.
- Tanpa gradient latar, glassmorphism, blob, emoji ikon, `shadow-lg`, `rounded-2xl`.
- Mobile 375px: katalog grid **2 kolom compact**, tanpa horizontal overflow.

## 9. Metrik keberhasilan (asumsi yang perlu diuji)

- Pengunjung bisa menyelesaikan 3 langkah tanpa bantuan.
- Minimal 1 dari 4 pengguna hasil menekan "Kirim ke WhatsApp".
- Pemilik toko menerima pesan yang bisa langsung dipakai untuk menyiapkan barang.
- Pemilik toko dapat memperbarui harga/status/foto produk melalui `/admin` tanpa mengubah kode.