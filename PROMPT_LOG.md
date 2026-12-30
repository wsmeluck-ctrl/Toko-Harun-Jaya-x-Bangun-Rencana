# Prompt Log — BangunRencana

## [30 Des 2026] Step 1 — Setup Vite + React + TS strict + Tailwind
**Feature:** Project setup
**Prompt:** "Setup Vite 5 + React 18 + TypeScript strict + Tailwind CSS 3.4 + Lucide React + Vitest, path alias @/, palet warna safety orange dan font Plus Jakarta Sans + Inter."
**AI Tool:** Freebuff
**Output:** `package.json`, `vite.config.ts` (alias `@/` + config Vitest), `tsconfig*.json` (strict), `tailwind.config.js` (warna & font custom), `postcss.config.js`, `index.html` (Google Fonts), `src/index.css`, `src/main.tsx`, `src/App.tsx` placeholder.
**Evaluation:** _(isi setelah test: sesuai / perlu revisi)_
**Revision:** _(isi bila ada)_
**Testing:** _(isi hasil `npm run dev` dan test browser)_

## [30 Des 2026] Step 2 — Types + Data + Formula Registry
**Feature:** Types, data produk/toko/preset, registry rumus
**Prompt:** "Buat `src/types/index.ts`, `src/data/produk.ts` (15 produk), `src/data/store.ts`, `src/data/presets.ts` (3 preset), dan `src/formulas/registry.ts` (7 rumus, label `draft`)."
**AI Tool:** Freebuff
**Output:** Types lengkap (JobType, Product, MaterialResult, CalculationResult, WizardState/Action, Preset). 15 produk sesuai brief. 7 rumus: 3 keramik, 1 pengecatan, 3 pasangan bata. `JobType` hanya didefinisikan di types, diimpor oleh registry (brief menulisnya dua kali).
**Evaluation:** _(isi setelah test: sesuai / perlu revisi)_
**Revision:** _(isi bila ada)_
**Testing:** `npm run build` lulus (exit 0). Belum ada test unit; angka rumus dicek manual di Step 3.

## [30 Des 2026] Step 3 — Calculation Engine + Unit Test
**Feature:** `calculate()` untuk 3 jenis pekerjaan + 8 test case Vitest
**Prompt:** "Buat `src/calculations/engine.ts` sesuai PRD Section 7 dan `engine.test.ts` minimal 5 test case. Hitung expected value manual dari rumus, jangan pakai angka tebakan di brief."
**AI Tool:** Freebuff
**Output:** Engine memetakan formula → produk → jumlah, subtotal, total. Test T-01 s.d. T-08. Expected value dihitung manual (mis. keramik 3×4 = 9 dus, bukan 14; bata 3×4 = 552 buah, bukan 221).
**Evaluation:** ⚠️ T-06 gagal di run pertama (expected 1,5 m³, dapat 0,5 m³) karena test memakai `l`, padahal rumus bata memakai `p × t`. Implementasi benar; test yang salah.
**Revision:** "Ubah kasus T-06 jadi p=30, t=2,5 untuk pasir 1,5 m³."
**Testing:** `npx vitest run` — 8/8 pass (exit 0). `npm run build` lulus (exit 0).

## [30 Des 2026] Step 4 — Utils Format
**Feature:** `formatRp`, `formatQty`, `formatWA`, `formatPesanWA`, `formatDaftarTeks`, `buatTautanWA`
**Prompt:** "Buat `src/utils/format.ts`: formatRp pakai Intl id-ID, formatWA normalisasi ke 628…, formatPesanWA menghasilkan pesan WhatsApp terformat dari CalculationResult."
**AI Tool:** Freebuff
**Output:** `src/utils/format.ts`. Format dimensi dinding dibuat eksplisit: "Dinding 3 × 2,5 m · ruangan 3 × 4 m" supaya tidak tertukar dengan luas lantai.
**Evaluation:** ✅ Sesuai. Format WA ikut menerima nomor 08… dan +62.
**Revision:** `formatDimensi` diubah dari "3 × 4 m, tinggi 2,5 m" menjadi "Dinding p × t · ruangan p × l".
**Testing:** Test T-09 s.d. T-12 di `format.test.ts` lulus.

## [30 Des 2026] Step 5 — Navbar + Hero
**Feature:** Navbar sticky, hero dengan dot grid dan kartu pratinjau nota dinding 3×4
**Prompt:** "Buat Navbar (logo, link Kalkulator/Katalog/Toko, tombol WA) dan Hero blueprint dengan badge Lucide HardHat, headline, 2 CTA, dan Nota compact hasil calculate('pasangan_bata', 3×4, 2,5)."
**AI Tool:** Freebuff
**Output:** `Navbar.tsx`, `Hero.tsx`, `Nota.tsx` (dipakai ulang di hasil), `StripeDivider.tsx`, class `.bg-dot-grid`.
**Evaluation:** ✅ Sesuai. Preview card berisi nota nyata dari engine, bukan ilustrasi.
**Revision:** -
**Testing:** Cek browser: hero tampil, nota contoh 552 bata / Rp 673.800.

## [30 Des 2026] Step 6 — How It Works
**Feature:** 3 langkah dengan angka monospace 01/02/03
**Prompt:** "Buat section Cara Kerja: 3 kartu dengan angka font-mono text-6xl text-orange-500/20 di background, ikon MousePointerClick, Calculator, MessageCircle."
**AI Tool:** Freebuff
**Output:** `HowItWorks.tsx`.
**Evaluation:** ✅ Sesuai design system.
**Revision:** -
**Testing:** Cek browser: 3 kartu tampil, angka besar samar di kanan atas.

## [30 Des 2026] Step 7 — Calculator Section
**Feature:** Wizard 3 langkah, preset, validasi, nota, Mode Tukang, bubble WA, salin, cetak, permalink, localStorage
**Prompt:** "Buat kalkulator dengan useReducer (WizardState), progress 3 step, 3 preset, job picker, form dimensi bervalidasi, result view berisi nota, toggle Bahasa Awam/Mode Tukang, pratinjau bubble WA, tombol WA/Salin/Cetak/Hitung Ulang, print stylesheet, permalink ?job=&p=&l=&t=, dan localStorage."
**AI Tool:** Freebuff
**Output:** `CalculatorSection.tsx`, `reducer.ts`, `validation.ts`, `Progress.tsx`, `PresetButtons.tsx`, `JobPicker.tsx`, `DimensionForm.tsx`, `ResultView.tsx`, `utils/permalink.ts`, `utils/storage.ts`, print CSS, `expression` di registry untuk Mode Tukang.
**Evaluation:** ⚠️ Preset di brief tertulis "auto-fill dan ke step 2", tetapi juga "langsung"; dipilih langsung ke hasil (step 3) karena lebih cepat, dan "Ubah ukuran" mengembalikan ke form berisi nilai. Browser mencatat clipboard gagal hanya saat klik sintetis tanpa gesture; klik nyata berhasil ("Tersalin").
**Revision:** Rumus ditampilkan lewat field `expression` di registry; notifikasi salin diberi `role=status`.
**Testing:** `npx vitest run` — T-13 s.d. T-15d lulus. Browser: preset, form, validasi kosong/negatif, Mode Tukang, salin (Tersalin 2 detik), bubble WA, refresh URL, localStorage — semua OK.

## [30 Des 2026] Step 8 — Catalog Section
**Feature:** 15 produk, filter kategori, badge Simulasi, empty state
**Prompt:** "Buat katalog dengan filter kategori dari data produk, kartu tanpa foto (placeholder abu berisi kategori dan kode), harga tabular-nums, badge Simulasi, dan empty state."
**AI Tool:** Freebuff
**Output:** `CatalogSection.tsx`, `utils/catalog.ts`. Data punya 8 kategori (brief menulis 7 tetapi mendaftar 8); filter memakai semua kategori yang ada + "Semua".
**Evaluation:** ✅ Sesuai.
**Revision:** -
**Testing:** Browser: filter "Cat" → 2 produk; T-16 s.d. T-16c lulus.

## [30 Des 2026] Step 9 — Store Info + Footer
**Feature:** Info toko, tombol WA, Google Maps, footer disclaimer
**Prompt:** "Buat section Toko (alamat, jam buka, area kirim, tombol WA, Google Maps) dan footer dengan disclaimer, copyright, 'Dibuat untuk VibeIT 2026'."
**AI Tool:** Freebuff
**Output:** `StoreSection.tsx`, `Footer.tsx`.
**Evaluation:** ✅ Sesuai.
**Revision:** -
**Testing:** Cek browser: info toko dan footer tampil.

## [30 Des 2026] Step 10 — Mobile Polish + Error States
**Feature:** 375px tanpa scroll horizontal, CTA WA melayang, ring fokus, error states
**Prompt:** "Rapikan mobile 375px, tambah sticky WA CTA (md:hidden), focus-visible ring, kontras AA, dan kotak error."
**AI Tool:** Freebuff
**Output:** `StickyWa.tsx`, `:focus-visible` global, skip link, error alert kalkulator, state error advisor, tombol oranye memakai teks gelap, tombol WA memakai teks gelap.
**Evaluation:** ✅ Di 375px scrollWidth 360 (tidak ada scroll horizontal). CTA WA melayang tampil di mobile dan tersembunyi di desktop.
**Revision:** Warna ikon WA di navbar diubah ke gelap agar kontras ikon memenuhi 3:1.
**Testing:** Cek browser 375px dan 1280px.

## [30 Des 2026] Step 11 — Deploy Awal
**Feature:** `vercel.json`, `.env.example`, siap deploy
**Prompt:** "Siapkan konfigurasi Vercel untuk Vite dan env example."
**AI Tool:** Freebuff
**Output:** `vercel.json` (`framework: vite`), `.env.example`.
**Evaluation:** ⚠️ **Belum di-deploy.** Mesin ini tidak punya repo git, CLI Vercel/GitHub, atau token. Perlu akun GitHub + Vercel milik Anda.
**Revision:** -
**Testing:** `npm run build` lulus; belum ada URL live.

## [30 Des 2026] Step 12 — AI Advisor
**Feature:** `POST /api/advisor` (Gemini 2.0 Flash) + kotak cerita di kalkulator
**Prompt:** "Buat serverless function `/api/advisor` yang meminta Gemini mengubah cerita jadi JSON {job_type,p,l,t,balasan} tanpa menghitung material; klien mengisi form, dengan loading, timeout, error, dan fallback ke form manual."
**AI Tool:** Freebuff
**Output:** `api/advisor.ts` (Web API handler, timeout 12 detik, validasi input 5–500 karakter, pembersih JSON berpagar), `AdvisorBox.tsx` (timeout 15 detik, validasi angka 0–200, `AbortController`), `tsconfig.node.json` menyertakan `api`.
**Evaluation:** ⚠️ Jalur sukses dengan Gemini asli belum diuji karena belum ada `GEMINI_API_KEY`. Jalur fallback teruji di lokal: 404 → pesan "Asisten AI sedang tidak tersedia…", form manual tetap jalan.
**Revision:** -
**Testing:** `npm run build` lulus (termasuk typecheck `api/advisor.ts`). Browser: fallback tampil.

## [30 Des 2026] Step 13 — Polish + Testing
**Feature:** 25 unit test, cek browser, dokumentasi
**Prompt:** "Tambah test untuk format, permalink, validasi, reducer, katalog; jalankan semua; cek browser; tulis PRD/RUMUS/PRODUK/TEST_CASES."
**AI Tool:** Freebuff
**Output:** `format.test.ts`, `permalink.test.ts`, `validation.test.ts`, `reducer.test.ts`, `catalog.test.ts`; `PRD.md`, `RUMUS.md`, `PRODUK.md`, `TEST_CASES.md`.
**Evaluation:** ⚠️ Belum diuji di HP fisik/Safari, cetak nota ke printer, dan Gemini asli.
**Revision:** -
**Testing:** `npx vitest run` — 6 file, 25/25 pass (exit 0). `npm run build` lulus. Browser Chromium lokal: alur preset, form, Mode Tukang, WA link, salin, refresh URL, katalog, fallback AI, 375px/1280px — OK.

## [30 Des 2026] Step 14 — Final Deploy + Demo Prep
**Feature:** Demo script 5 menit, repo git lokal
**Prompt:** "Tulis demo script 5 menit dan siapkan repo untuk deploy final."
**AI Tool:** Freebuff
**Output:** `DEMO_SCRIPT.md`; repo git lokal di-commit. Deploy final menunggu akun GitHub/Vercel.
**Evaluation:** ⚠️ Deploy dan latihan 3× belum dilakukan (perlu akun Anda dan latihan bersama).
**Revision:** -
**Testing:** Commit lokal dibuat; instruksi deploy ada di ringkasan akhir.
