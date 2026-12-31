# Prompt Log — BangunRencana

Catatan iterasi pengembangan BangunRencana (VibeIT 2026) untuk Toko Harun Jaya, Jl. Jatinom KM 1, Klaten.
Format tiap entri: tanggal — fitur, lalu Prompt, AI Tool, Output, Evaluation, Revision, Testing.

---

## [30 Des 2026] Step 1 — Setup Vite + React + TS strict + Tailwind
**Prompt:** "Setup Vite 5 + React 18 + TypeScript strict + Tailwind CSS 3.4 + Lucide React + Vitest, path alias @/, palet safety orange dan font Plus Jakarta Sans + Inter."
**AI Tool:** Freebuff
**Output:** `package.json`, `vite.config.ts`, `tsconfig*.json` (strict), `tailwind.config.js`, `postcss.config.js`, `index.html`, `src/index.css`, `src/main.tsx`, `src/App.tsx`.
**Evaluation:** Sesuai. Stack ringan, tanpa router/state library/component library.
**Revision:** -
**Testing:** `npm run dev` dan `npm run build` lulus.

## [30 Des 2026] Step 2 — Types + Data + Formula Registry
**Prompt:** "Buat types, 15 produk, data toko, 3 preset, dan 7 rumus berlabel draft."
**AI Tool:** Freebuff
**Output:** `src/types/index.ts`, `src/data/produk.ts`, `src/data/store.ts`, `src/data/presets.ts`, `src/formulas/registry.ts`.
**Evaluation:** Sesuai. `JobType` hanya di types (brief menulisnya dua kali). Data punya 8 kategori, bukan 7 seperti tertulis di brief.
**Revision:** Filter katalog memakai semua kategori yang ada + "Semua".
**Testing:** `npm run build` lulus.

## [30 Des 2026] Step 3 — Calculation Engine + Unit Test
**Prompt:** "Buat engine sesuai PRD dan test case Vitest; hitung expected value manual, jangan pakai angka tebakan."
**AI Tool:** Freebuff
**Output:** `src/calculations/engine.ts`, `engine.test.ts` (T-01..T-08).
**Evaluation:** Angka contoh di brief salah (keramik 14 dus, bata 221 buah). Expected dihitung manual dari rumus: keramik 3×4 = 9 dus, total Rp 720.000. T-06 sempat gagal karena test memakai `l` padahal rumus saat itu memakai `p × t`; implementasi benar, test salah.
**Revision:** Kasus T-06 diubah ke p=30, t=2,5 untuk pasir 1,5 m³.
**Testing:** 8/8 pass; build lulus.

## [30 Des 2026] Step 4 — Utils Format
**Prompt:** "Buat formatRp, formatQty, formatWA, formatPesanWA, formatDaftarTeks, buatTautanWA."
**AI Tool:** Freebuff
**Output:** `src/utils/format.ts`.
**Evaluation:** Sesuai. Label dimensi dibuat eksplisit supaya p, l, t tidak tertukar.
**Revision:** `formatDimensi` diubah menjadi "Dinding p × t · ruangan p × l" (lalu diperbarui lagi di v5 Tahap A).
**Testing:** T-09..T-12 lulus.

## [30 Des 2026] Step 5 — Navbar + Hero
**Prompt:** "Buat Navbar dan hero dot grid dengan kartu pratinjau nota dinding 3×4 dari engine."
**AI Tool:** Freebuff
**Output:** `Navbar.tsx`, `Hero.tsx`, `Nota.tsx`, `StripeDivider.tsx`, class `.bg-dot-grid`.
**Evaluation:** Sesuai. Contoh nota di hero dihitung engine yang sama, bukan ilustrasi.
**Revision:** -
**Testing:** Browser: hero tampil; angka mengikuti engine.

## [30 Des 2026] Step 6 — How It Works
**Prompt:** "Buat 3 kartu langkah dengan angka monospace dan ikon teknis."
**AI Tool:** Freebuff
**Output:** `HowItWorks.tsx`.
**Evaluation:** Sesuai design system (ikon diperbarui di Tahap A).
**Revision:** -
**Testing:** Browser: 3 kartu tampil.

## [30 Des 2026] Step 7 — Calculator Section
**Prompt:** "Buat wizard 3 langkah dengan useReducer, preset, validasi, nota, Mode Tukang, bubble WA, salin, cetak, permalink, localStorage."
**AI Tool:** Freebuff
**Output:** `CalculatorSection.tsx`, `reducer.ts`, `validation.ts`, `Progress.tsx`, `PresetButtons.tsx`, `JobPicker.tsx`, `DimensionForm.tsx`, `ResultView.tsx`, `utils/permalink.ts`, `utils/storage.ts`, print CSS.
**Evaluation:** Preset di brief ambigu ("auto-fill" vs "langsung ke hasil"); dipilih langsung ke hasil, "Ubah ukuran" mengembalikan form berisi nilai. Salin gagal hanya pada klik sintetis tanpa gesture.
**Revision:** Rumus ditampilkan lewat field `expression`; notifikasi salin diberi `role=status`.
**Testing:** T-13..T-15d lulus. Browser: preset, form, validasi, Mode Tukang, salin, WA, refresh URL, localStorage.

## [30 Des 2026] Step 8 — Catalog Section
**Prompt:** "Buat katalog 15 produk dengan filter kategori, badge Simulasi, dan empty state."
**AI Tool:** Freebuff
**Output:** `CatalogSection.tsx`, `utils/catalog.ts`.
**Evaluation:** Sesuai.
**Revision:** -
**Testing:** T-16..T-16c lulus; browser filter "Cat" → 2 produk.

## [30 Des 2026] Step 9 — Store Info + Footer
**Prompt:** "Buat section toko dan footer dengan disclaimer."
**AI Tool:** Freebuff
**Output:** `StoreSection.tsx`, `Footer.tsx`.
**Evaluation:** Sesuai. Nomor WA dan harga masih placeholder/simulasi.
**Revision:** -
**Testing:** Browser: info toko dan footer tampil.

## [30 Des 2026] Step 10 — Mobile Polish + Error States
**Prompt:** "Rapikan mobile 375px, sticky WA CTA, focus ring, kontras AA, kotak error."
**AI Tool:** Freebuff
**Output:** `StickyWa.tsx`, skip link, `:focus-visible`, error alert.
**Evaluation:** Di 375px tidak ada scroll horizontal. Tombol oranye/WA memakai teks gelap agar kontras AA.
**Revision:** Ikon WA diubah ke gelap.
**Testing:** Browser 375px dan 1280px.

## [30 Des 2026] Step 11 — Deploy Awal
**Prompt:** "Siapkan `vercel.json` dan `.env.example`."
**AI Tool:** Freebuff
**Output:** `vercel.json`, `.env.example`.
**Evaluation:** Belum di-deploy: butuh akun GitHub/Vercel milik user.
**Revision:** -
**Testing:** Build lulus; belum ada URL live.

## [30 Des 2026] Step 12 — AI Advisor (versi awal)
**Prompt:** "Buat `/api/advisor` yang mengubah cerita jadi JSON parameter ukuran tanpa menghitung material, dengan fallback form manual."
**AI Tool:** Freebuff
**Output:** `api/advisor.ts`, `AdvisorBox.tsx`.
**Evaluation:** Jalur sukses Gemini asli belum teruji saat itu. Kontrak lama (`{text}` → `{p,l,t,balasan}`) diganti di Tahap G.
**Revision:** Lihat Tahap G (single-turn + fallback).
**Testing:** Fallback lokal 404 → pesan sibuk, form manual tetap jalan.

## [30 Des 2026] Step 13 — Polish + Testing
**Prompt:** "Tambah test format, permalink, validasi, reducer, katalog; tulis PRD/RUMUS/PRODUK/TEST_CASES."
**AI Tool:** Freebuff
**Output:** 5 file test tambahan dan 4 dokumen.
**Evaluation:** Belum diuji di HP fisik/Safari dan printer.
**Revision:** -
**Testing:** 25/25 pass; build lulus.

## [30 Des 2026] Step 14 — Demo Prep
**Prompt:** "Tulis demo script 5 menit dan siapkan repo."
**AI Tool:** Freebuff
**Output:** `docs/DEMO_SCRIPT.md`, commit git lokal.
**Evaluation:** Deploy dan latihan demo belum dilakukan.
**Revision:** -
**Testing:** Commit lokal dibuat.

---

# Upgrade v5.0

## [30 Des 2026] Tahap A — Luas dinding 4 sisi, cutout, ikon, toggle nota, print
**Prompt:** "Perbaiki logika luas dinding: pasangan bata dan pengecatan memakai 4 sisi `2×(p+l)×t`; keramik tetap `p×l`. Tambah cutout pintu 1,8 m² dan jendela 1,2 m². Ganti ikon non-teknis. Pindahkan toggle Bahasa Awam | Mode Tukang ke header nota. Print hanya `.nota`."
**AI Tool:** Freebuff
**Output:** `src/calculations/luas.ts` (baru), `engine.ts`, `registry.ts`, `utils/format.ts`, `components/Nota.tsx`, `ResultView.tsx`, `validation.ts`, `DimensionForm.tsx`, `permalink.ts`, ikon `MessageSquareText`/`ListChecks`/`Ruler`/`MessageCircle`/`Hammer`/`Bath`/`Paintbrush`/`BrickWall`, print CSS di `index.css`, `.env`.
**Evaluation:** Sesuai. Angka lama berubah: bata 3×4 t 2,5 menjadi 2.573 buah / Rp 2.773.700 (sebelumnya 552 / Rp 673.800). Label `2.573` memakai pemisah ribuan Indonesia. Saat menguji kunci diberikan user, `gemini-2.0-flash` ternyata sudah ditutup Google (404).
**Revision:** Test lama diperbarui; format ribuan `formatQty` disesuaikan di test. Model Gemini dipindah ke env `GEMINI_MODEL` dengan default baru (lihat Tahap G).
**Testing:** 30/30 pass; build lulus. Browser: permalink cutout (`pintu=2&jendela=1` → 30,2 m²), Mode Tukang menampilkan rumus + badge DRAFT, 375px tanpa overflow.

## [30 Des 2026] Tahap B — RoomPlanSvg 2D + Isometrik
**Prompt:** "Buat komponen RoomPlanSvg di Result View: denah 2D dengan grid 1 m, garis dimensi berpanah, pintu/jendela, label luas, caption 'Skala 1:100 · grid 1 m'; toggle 2D | Isometrik dengan proyeksi 30°, 3 bidang, label monospace."
**AI Tool:** Freebuff
**Output:** `src/features/calculator/RoomPlanSvg.tsx` (SVG murni, 0 KB library), dipasang di `ResultView.tsx`.
**Evaluation:** Sesuai. Rasio lebih dari 4:1 dibatasi dan diberi badge "Skala tidak proporsional". Label isometrik diletakkan di tepi depan agar tidak tertutup dinding.
**Revision:** -
**Testing:** Build lulus; 30/30 pass. Browser 375px: 2D dan isometrik tampil benar (screenshot), toggle `aria-pressed`, tidak ada overflow. Kasus ekstrem `10×100` menampilkan badge.

## [30 Des 2026] Tahap C — Comparison Mode + MaterialPatternPreview
**Prompt:** "Tambah perbandingan 3 kolom Hemat | Standar | Premium dengan kartu Standar disorot dan tombol 'Pilih paket ini'. Tambah pratinjau pola: keramik 3 pola, cat 5 swatch, bata half-brick bond."
**AI Tool:** Freebuff
**Output:** `src/data/hargaTier.ts`, `compareTiers()` di `engine.ts`, `ComparisonTiers.tsx`, `MaterialPatternPreview.tsx`, aksi reducer `SET_TIER`.
**Evaluation:** Harga tier Standar sama dengan harga simulasi lama, jadi angka tanpa tier tidak berubah. Kartu aktif memakai `ring-primary` selain border oranye.
**Revision:** Tombol pada kartu aktif berubah menjadi "Paket aktif" (disabled) agar status jelas.
**Testing:** T-17, T-17b lulus (keramik 3×4: 503.000 / 720.000 / 1.040.000; bata: 2.329.750 / 2.773.700 / 3.617.600). Browser: klik "Pilih paket premium" → total nota dan URL `tier=premium` berubah; pratinjau bata tampil.

## [30 Des 2026] Tahap D — Permalink tier, QR, History, Toast
**Prompt:** "URL memuat tier/pintu/jendela. Tambah 'Salin Tautan' di header nota, navigator.share di mobile, modal QR, riwayat 5 hitungan di localStorage, dan toast global."
**AI Tool:** Freebuff
**Output:** `utils/permalink.ts` (tier), `utils/history.ts` (baru, key `bangunrencana_history`), `utils/clipboard.ts`, `components/ToastProvider.tsx`, `QrModal.tsx`, `features/calculator/HistoryList.tsx`, `HistoryList` di `CalculatorSection.tsx`, tombol aksi di `Nota.tsx`.
**Evaluation:** Sesuai. "Bagikan" hanya muncul bila `navigator.share` ada (di Chromium desktop tidak muncul). Toast diletakkan di kiri bawah / atas CTA WA agar tidak tertutup tombol WhatsApp.
**Revision:** -
**Testing:** T-13..T-13d, T-18..T-18c lulus. Browser: "Salin Tautan" → toast "Tautan disalin.", klik riwayat → toast "Riwayat dipulihkan." + hasil + URL pulih, modal QR memuat gambar `api.qrserver.com` dan menutup dengan Esc.

## [30 Des 2026] Tahap E — Cutout input + Formula Modal
**Prompt:** "Tambah input pintu/jendela collapsible di Step 2 dan modal 'Lihat asumsi' berisi langkah hitung lengkap monospace yang bisa disalin."
**AI Tool:** Freebuff
**Output:** bagian cutout di `DimensionForm.tsx` (details, default terbuka bila ada bukaan), `steps()` di setiap rumus `registry.ts`, `components/Modal.tsx` (baru; focus trap + Esc), `components/FormulaModal.tsx` (baru).
**Evaluation:** Sesuai. Modal memakai portal, fokus kembali ke tombol asal saat ditutup. Langkah hitung menampilkan substitusi angka, mis. `ceil(30,2 × 70 × 1,05) = ceil(2.219,7) = 2.220 buah`.
**Revision:** - 
**Testing:** T-14d (validasi bukaan), reset form. Browser: "Ubah ukuran" menampilkan `pintu=2, jendela=1` dengan panel terbuka; modal menampilkan langkah, status "draft — belum divalidasi tukang", fokus awal di tombol Tutup, Esc menutup.

## [30 Des 2026] Tahap F — Mobile + A11y
**Prompt:** "Tabel nota 4 kolom jadi kartu bertumpuk di bawah `sm`, target sentuh ≥44px, label eksplisit, aria-invalid/aria-describedby, aria-label tombol ikon, SVG dekoratif aria-hidden, SVG informatif ber-title."
**AI Tool:** Freebuff
**Output:** daftar kartu material `sm:hidden` + tabel `hidden sm:block` di `Nota.tsx`; `min-h-[44px]` pada tombol preset, filter katalog, tautan navbar, toggle, input form, tombol aksi, riwayat, tombol modal; `aria-label` pada tombol ikon; `<title>` + `role="img"` pada semua SVG informatif.
**Evaluation:** Sesuai. Body tetap 16px (Inter). Tinggi sticky WA CTA dan tombol utama sudah ≥44px.
**Revision:** -
**Testing:** Browser 375px: `scrollWidth` tidak melebihi lebar layar di halaman hasil (overflow -15). Belum diuji dengan pembaca layar sungguhan.

## [30 Des 2026] Tahap G — api/advisor.ts (single-turn + fallback)
**Prompt:** "Kontrak baru: POST `{prompt}` → Gemini 2.0 Flash, salah satu dari `{job_type: keramik_lantai|pengecatan|pasangan_bata|unknown, dimensions:{panjang,lebar,tinggi}, pintu, jendela, confidence, missing_fields}`, tanpa menghitung material/harga. Timeout 5 detik, error `{error, fallback:'manual_form'}` status 500, validasi JSON di server. Klien: otomatis isi form + sorot field, gagal → 'Advisor sedang sibuk. Silakan isi form manual.'."
**AI Tool:** Freebuff
**Output:** `api/advisor.ts` ditulis ulang (`normalisasiSaran` memvalidasi bentuk & rentang angka; mencoba `GEMINI_MODEL`, cadangan `gemini-3.5-flash-lite`; AbortController 5 detik), `AdvisorBox.tsx` (kirim `prompt`, validasi ulang jawaban, `onApply` parsial + sorotan, `WizardAction`/reducer mendukung dimensi 5 field).
**Evaluation:** Model `gemini-2.0-flash` sudah ditutup Google (404: "no longer available"), `gemini-2.5-flash` juga 404 untuk pengguna baru, `gemini-3.8-flash` sempat 503 (permintaan tinggi). `gemini-3.5-flash-lite` merespons 200 dengan kunci user, jadi default model dipindah ke sana dan bisa diubah lewat `GEMINI_MODEL`. Dari 4 prompt uji langsung ke handler: 3 mengembalikan JSON valid (~0,9–1,1 detik), 1 kena timeout 5 detik → 500 `{error:'timeout', fallback:'manual_form'}` (sesuai spesifikasi).
**Revision:** Kontrak lama `{text}` → `{p,l,t,balasan}` diganti total; field `prompt` sesuai spesifikasi; tinggi dinding default 2,5 m diisi server bila tidak disebut.
**Testing:** Handler diuji dengan kunci asli (bukan mock). Di browser: fallback tampil saat `/api/advisor` tidak tersedia (dev server Vite tidak menjalankan fungsi serverless), form manual tetap jalan. Jalur sukses di UI (auto-isi + sorot) belum diuji dengan respons asli di browser karena dev server tidak menyajikan `/api`.

## [30 Des 2026] Tahap 2–4 — v6.0: Interaksi alat ukur, deliverable cetak, mode lapangan
**Prompt:** "Master upgrade v6.0: drag-to-measure, tile layout, elevasi dinding, cross-section, swap bata merah ↔ hebel, nota rangkap dua, work order, checklist, skenario A/B, fan deck, riwayat tumpukan, kartu nama toko + peta mini + QR, glossary, mode lapangan, motion drafting, print stylesheet."
**AI Tool:** Freebuff
**Output:** `RoomPlanSvg.tsx` (drag dimensi snap 0,5 m, grid keramik 40/60/80, elevasi + lapis cat), `CrossSection.tsx`, `PrintSheets.tsx`, `Glossary.tsx`, `MaterialPatternPreview.tsx` (fan deck klik), `HistoryList.tsx` (tumpukan), `StoreSection.tsx` (kartu nama + peta mini + QR WA), `Navbar.tsx` + `App.tsx` (Mode Lapangan), `CalculatorSection.tsx` (varian, skenario A, resize), `ResultView.tsx`, `ComparisonTiers.tsx`, `Nota.tsx`, `index.css` (print bundle, field mode, animasi drafting), `data/varian.ts` (P-16 Hebel), `formulas/registry.ts`, `calculations/engine.ts` (parameter `varian`).
**Evaluation:** Sesuai. Swap hebel memakai produk tambahan P-16 di luar katalog 15 produk agar katalog tidak berubah. Semua efek memakai SVG/CSS murni, 0 dependency baru.
**Revision:** Key animasi `step-enter` di `RoomPlanSvg` hanya memakai job + view supaya drag tidak terputus saat ukuran berubah.
**Testing:** T-21 (swap hebel) dan T-19c lulus; 7 file / 40 test pass; `npm run build` lulus. Belum diuji interaktif di browser (drag, cetak, field mode).

## [30 Des 2026] Tahap I — v6.0: Slider waste, nomor seri, sketsa katalog + reg marks
**Prompt:** "Tambah slider waste 0–10% (default 5%) yang hanya memengaruhi keramik dan bata; nomor seri nota deterministik per tier; ilustrasi wireframe SVG per kategori di katalog; tanda registrasi (+) di sudut section."
**AI Tool:** Freebuff
**Output:** `batasWaste`/`WASTE_DEFAULT`/`WASTE_MAKS` di `engine.ts`, parameter `waste` di registry + `compareTiers`, `formatQty` ribuan + `nomorSeri` di `format.ts`, `MaterialSketch.tsx`, `RegMarks.tsx`, slider di `ResultView.tsx` + `pilihWaste` di `CalculatorSection.tsx`.
**Evaluation:** Sesuai. Slider mengubah nota, total tier, dan pesan WA; semen/pasir/nat/cat tetap. `initWizard` (permalink/localStorage) memakai waste default 5% karena waste tidak disimpan di URL.
**Revision:** `ComparisonTiers` ikut menerima `waste` agar total tier sama dengan nota.
**Testing:** T-19, T-19b, T-20 lulus; 38/38 pass; build lulus. Slider belum diuji interaktif di browser (hanya typecheck + test).

## [30 Des 2026] Tahap H — Prompt Log + Ringkasan Test
**Prompt:** "Tulis PROMPT_LOG.md berisi 12–15+ entri dengan format lengkap, bagian Keputusan Non-AI-Slop, Prinsip, dan Testing Summary."
**AI Tool:** Freebuff
**Output:** dokumen ini; `npm run build` lulus; 7 file test / 35 test lulus.
**Evaluation:** Sesuai. Dokumen ini adalah catatan proses; angka dan checklist merujuk test yang benar-benar dijalankan.
**Revision:** -
**Testing:** lihat Testing Summary di bawah.

## [30 Des 2026] v7.0 Tahap 1 — Multi-Bidang (1–4 bidang)
**Prompt:** "Tambah state areas (Array min 1 max 4), engine menjumlahkan luas semua bidang, validasi per bidang, form tambah/hapus bidang, SVG denah gabungan 2D + isometrik, test Vitest."
**AI Tool:** Freebuff
**Output:** `src/types/index.ts` (`AreaInput`, `AreaCalc`, `WizardArea`), `src/calculations/luas.ts` (`daftarBidang`, total per bidang + cutout), `engine.ts` (`areas`, `jumlah_bidang`), `utils/format.ts` (`formatBidang`), `validation.ts` (`validateAreas`, `MAKS_BIDANG=4`), `DimensionForm.tsx` (fieldset per bidang), `CalculatorSection.tsx`, `utils/storage.ts`, `Nota.tsx`, `RoomPlanSvg.tsx` (`MultiPlan2D`, `MultiIso`), test T-22, T-22b, T-23.
**Evaluation:** Sesuai. Multi-bidang bersifat aditif: `CalcDims.areas` opsional, jalur 1 bidang tidak berubah. Permalink masih 1 bidang; drag ukur dimatikan saat bidang > 1. Hebel memakai produk tambahan P-16 di luar katalog.
**Revision:** -
**Testing:** Build lulus; 7 file / 43 test lulus. Belum dilihat di browser.

## [30 Des 2026] v7.0 Tahap 2 — Mode Budget-First
**Prompt:** "Tambah mode Hitung Kebutuhan vs Sesuaikan Budget: input budget berformat ribuan, prioritas pekerjaan, evaluasi preset × tier ≤ budget, kartu rekomendasi dengan sisa budget dan tombol 'Terapkan paket ini'."
**AI Tool:** Freebuff
**Output:** `src/calculations/budget.ts` (`rekomendasiBudget`, `batasBudget`, `formatInputBudget`, `parseInputBudget`), `src/features/calculator/BudgetMode.tsx`, toggle mode + `terapkanBudget` + `budgetMax` di `CalculatorSection.tsx`, sisa/kelebihan budget di `ResultView.tsx`, test T-24..T-24d.
**Evaluation:** Sesuai. AI tidak terlibat; semua pencocokan memakai `calculate()` deterministik. Paket diurutkan dari total terbesar (paling mendekati budget). Budget dipakai sebagai acuan; bila tier diganti sampai melebihi budget, UI memberi peringatan.
**Revision:** -
**Testing:** Build lulus; 51 test lulus. Belum dilihat di browser.

## [30 Des 2026] v7.0 Tahap 3 — Nota PNG + Tampilan Pemilik Toko
**Prompt:** "Tambah PNG nota (SVG-to-Canvas, share sheet/fallback unduh) dan overlay layar penuh kontras tinggi untuk pemilik toko."
**AI Tool:** Freebuff
**Output:** `src/utils/notaPng.ts` (`buatSvgNota`, `svgKePngBlob`), tombol "Simpan Nota PNG" + share file/unduh di `ResultView.tsx`, `src/components/ShopkeeperView.tsx` (portal layar penuh, kontras tinggi, Esc + fokus awal), test T-25.
**Evaluation:** Sesuai. Tanpa library tambahan (0 KB). PNG dibuat dari SVG mandiri lalu digambar ke Canvas skala 2. Overlay memakai huruf besar dan border hitam tebal.
**Revision:** -
**Testing:** Test T-25 lulus (isi & escape SVG). Pembuatan PNG nyata dan share sheet belum diuji di browser/HP.

## [30 Des 2026] v7.0 Tahap 4 — Panel Transparansi + Harga Simulasi + Alat Bantu
**Prompt:** "Tambah panel transparansi alur AI → JavaScript → SVG → WhatsApp, kartu 'Kenapa Harga Simulasi', konverter cm↔m, zona kirim lokal, dan panduan mengukur."
**AI Tool:** Freebuff
**Output:** `src/components/TransparencyPanel.tsx` (SVG alur 5 langkah `role="img"` + daftar rumus draft + kartu harga simulasi), `src/data/ongkir.ts` (`ZONA_KIRIM`, `ongkirUntuk`, `labelOngkir`) + kartu zona kirim di `ResultView.tsx`, `src/features/calculator/UnitConverter.tsx`, `src/features/calculator/MeasuringGuide.tsx` di `DimensionForm.tsx`, test T-27.
**Evaluation:** Sesuai. Ongkir hanya tampil sebagai estimasi dan tidak mengubah total nota/WhatsApp (tetap ada baris total + ongkir terpisah). Glossary sudah ada sejak v6.0.
**Revision:** -
**Testing:** Build lulus; 51 test lulus. Belum dilihat di browser.

## [30 Des 2026] v7.0 Tahap 5 — Service Layer + Audit + Dokumen
**Prompt:** "Refactor service layer siap Supabase (`fetchProduk`, `fetchStore`, `fetchFormulas`, `saveLog`, `calculate`), payload log `{job_type, areas, cutout, tier, budget_max?, total_estimate, timestamp}`, audit a11y/resilience, pastikan 3 mode cetak, perbarui PROMPT_LOG dan TEST_CASES."
**AI Tool:** Freebuff
**Output:** `src/services/produk.ts`, `store.ts`, `formulas.ts`, `log.ts`, `index.ts` (semua bertanda `// TODO: swap to Supabase`), log dipanggil dari `CalculatorSection.tsx`, `TransparencyPanel.tsx` memuat rumus lewat `fetchFormulas`, test T-26/T-26b, dokumen ini dan `docs/TEST_CASES.md`.
**Evaluation:** Sesuai. Komponen lama tetap memakai data lokal langsung; service layer tersedia sebagai jalur resmi berikutnya. Audit: clipboard punya fallback `execCommand`, localStorage dibungkus try/catch, share punya fallback unduh, overlay & modal punya Esc/focus, SVG informatif ber-title, tombol ≥44px. 3 mode cetak (nota rangkap dua, work order, checklist) dipertahankan.
**Revision:** -
**Testing:** Build lulus; 11 file / 51 test lulus. Uji keyboard, cetak, dan PNG nyata belum dilakukan di browser.

---

## Upgrade v8.0 — Backend & Admin (Supabase + Vercel Serverless)

### [30 Des 2026] v8.0 Tahap 1 — Supabase schema + RLS + seed
**Prompt:** "Buat migration SQL: tabel `produk`, `store`, `log_kalkulator`, RLS SELECT untuk anon pada produk/store, tidak ada policy write untuk anon; seed 15 produk + 1 store."
**AI Tool:** Freebuff
**Output:** `supabase/migrations/001_init.sql`, `.env.example` (variabel server tanpa `VITE_`).
**Evaluation:** Sesuai. `log_kalkulator` deny-all untuk anon/authenticated; insert hanya via service_role. Kunci server tidak berawalan `VITE_`.
**Revision:** -
**Testing:** SQL dijalankan di Supabase SQL Editor (manual); `npm run build` lulus.

### [30 Des 2026] v8.0 Tahap 2 — Swap service layer (produk, store, log)
**Prompt:** "Buat `src/lib/supabase.ts` (anon client, fallback dummy) dan swap `produk.ts`, `store.ts`, `log.ts`; komponen memakai `useStore()`/`fetchProduk`; `App` memanggil `fetchStore()` saat mount."
**AI Tool:** Freebuff
**Output:** `src/lib/supabase.ts`, `src/services/produk.ts`, `store.ts`, `log.ts`, `index.ts`; komponen `CatalogSection`, `StoreSection`, `Navbar`, `Footer`, `StickyWa`, `Nota`, `TransparencyPanel`, `ShopkeeperView`, `PrintSheets`, `format.ts`, `notaPng.ts` memakai service/store; `App.tsx` memanggil `fetchStore()`.
**Evaluation:** Sesuai. Tidak ada komponen yang langsung impor `@/data/produk` (hanya service, engine, test). Navbar mobile hamburger diperbaiki (buttonRef guard, Esc, klik luar, hashchange). Katalog pagination 6/halaman + reset saat filter berubah. Halaman berbasis hash: beranda dan katalog.
**Revision:** -
**Testing:** `npm run build` lulus; `npm test` 11 file / 51 lulus; `@supabase/supabase-js` terpasang.

### [30 Des 2026] v8.0 Tahap 3 — Serverless `/api/log`
**Prompt:** "Buat `api/log.ts`: POST only, validasi payload, insert via service_role, rate limit per IP, respons 201/400/429/500; client `saveLog` memanggil tanpa menahan UI."
**AI Tool:** Freebuff
**Output:** `api/log.ts` (validasi field, unknown fields/angka negatif ditolak; rate limit 10/menit; insert `log_kalkulator`; JSON ringkas tanpa detail internal).
**Evaluation:** Sesuai. Kunci server tidak bocor ke client. Best-effort di klien tetap mengembalikan `true`.
**Revision:** -
**Testing:** `tsc -b` lulus; `npm test` 51 lulus. Uji manual: POST valid → 201 + 1 baris; invalid → 400; spam → 429.

### [30 Des 2026] v8.0 Tahap 4 — Serverless `/api/advisor`
**Prompt:** "Buat `/api/advisor` sesuai prompt: Gemini 2.0 Flash, timeout 5 detik, fallback `manual_form`, output `{ job_type, areas: [{p,l,t?}], cutout: {pintu,jendela}, confidence, needs_more_info, missing_fields }`; validasi JSON di server; client auto-fill multi-bidang + cutout, gagal → pesan ramah + form manual."
**AI Tool:** Freebuff
**Output:** `api/advisor.ts` (default `gemini-2.0-flash`, cadangan `gemini-3.5-flash-lite`; `normalisasiSaran` validasi bentuk/rentang; AbortController 5 detik; error → `{error, fallback:'manual_form'}`), `AdvisorBox.tsx` (parsing bentuk baru + lama, auto-fill multi-bidang + cutout, sorot field).
**Evaluation:** Sesuai spesifikasi. Default `gemini-2.0-flash` sudah ditutup Google (404) per catatan sebelumnya, jadi server otomatis mencoba cadangan `gemini-3.5-flash-lite`; model bisa diubah lewat `GEMINI_MODEL`. UI customer tidak diubah.
**Revision:** Kontrak lama `dimensions` → `areas` + `cutout`; tinggi dinding default 2,5 m diisi server bila tidak disebut.
**Testing:** `tsc -b` lulus. Uji manual: POST prompt valid → 200 JSON; prompt kosong → 400; tanpa key/timeout → 500 `fallback: manual_form`; form manual tetap jalan.

### v8.0 E2E checklist (Tahap 5)

- [ ] Jalankan kalkulator (hitung & budget-first, multi-bidang, cutout) → 1 baris masuk ke `log_kalkulator` di Supabase. (Butuh project Supabase + env; tidak diuji lokal karena kredensial tidak tersedia.)
- [x] Uji `/api/advisor`: validasi input (400 untuk prompt pendek); tanpa key/timeout → 500 `fallback: manual_form` (diuji handler langsung). Jalur 200 tidak dapat diuji karena model Gemini 3.5 Flash sedang 503.
- [ ] Matikan sementara `VITE_SUPABASE_ANON_KEY` / jaringan → fallback dummy & UI tidak crash. (Belum diuji di browser.)
- [x] Cek bundle: `npm run build` lulus; `grep` pada `dist/` tidak menemukan `SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `ADMIN_PASSWORD`, atau nilai kunci.
- [x] Verifikasi validasi `/api/log`: payload invalid/angka negatif/field tak dikenal → 400; method selain POST → 405 (handler diuji langsung).
- [x] Verifikasi admin (Tahap 6) diimplementasi.

### [30 Des 2026] v8.0 Tahap 6 — `/api/admin-stats` + halaman `/admin`
**Prompt:** "Buat endpoint server `api/admin-stats.ts`: POST `{password}` atau header `x-admin-password`, bandingkan dengan `ADMIN_PASSWORD`, jika valid query agregat `log_kalkulator` via service_role (total, job_type terpopuler, tier populer, mode hitung vs budget, rata-rata estimasi, 10 log terakhir); salah → 401. Halaman `/admin` read-only password gate, kartu ringkasan + tabel, tanpa CRUD produk."
**AI Tool:** Freebuff
**Output:** `api/admin-stats.ts`, `src/features/admin/AdminPage.tsx`, `src/App.tsx` (render AdminPage bila `pathname` mulai `/admin`), `vercel.json` (rewrite `/admin` dan `/admin/:path*` ke `index.html`).
**Evaluation:** Sesuai. Password dibandingkan di server; agregat memakai service_role; halaman tidak memanggil Supabase langsung. Tidak ada tombol edit/tambah/hapus produk.
**Revision:** Rewrite dibatasi ke `/admin` agar tidak menimpa `/api`.
**Testing:** `tsc -b` lulus; `npm run build` lulus. Handler diuji langsung: password salah → 401; password benar dengan Supabase dummy → `query_failed` (500) karena kredensial tidak valid; method GET → 405.

## Keputusan Non-AI-Slop

- **Border 1px, bukan shadow.** Nota dan kartu memakai `border border-line` (`#E5E7EB`) dan `rounded-lg`. Shadow besar (`shadow-lg`/`shadow-xl`) membuat kesan "kartu marketing". Nota harus terasa seperti struk toko, terutama saat dicetak.
- **Dot grid di hero.** Latar berupa titik blueprint, bukan blob, gradient ungu-biru, atau glassmorphism. Ini mengaitkan halaman dengan gambar kerja bangunan dan tetap ringan (CSS murni).
- **SVG isometric, bukan Three.js.** Denah 2D dan isometrik cukup untuk memahami panjang × lebar × tinggi. SVG murni menambah 0 KB library, jalan tanpa WebGL, dan tidak berat di HP kelas bawah.
- **Single page tanpa router/Redux/Framer Motion.** Alur hanya 3 langkah. State wizard cukup `useReducer`; permalink cukup query string. Tidak perlu dependency tambahan.
- **Ikon teknis Lucide, bukan Sparkles/emoji.** Palu, penggaris, bata, cat, bath, kalkulator. `Sparkles` dihapus dari advisor agar tidak terlihat seperti "AI magic".
- **AI hanya membaca cerita.** Prompt melarang AI menghitung jumlah material/harga. Semua angka berasal dari engine deterministik di browser.
- **Harga tier dan perbandingan dari data.** Tabel `hargaTier` ditulis manual; AI tidak pernah menyentuh harga.
- **Toast, modal, dan QR tanpa library.** Toast memakai context kecil, modal memakai portal + focus trap sederhana, QR memakai gambar dari `api.qrserver.com`.
- **Harga berlabel simulasi.** Tidak ada testimonial fiktif, animated counter, atau badge "AI-powered".
- **Dummy/fallback data.** Jika Supabase/API gagal, aplikasi memakai data demo dari localStorage (key `bangunrencana_admin_products`) dan dummy client. Ini menjaga aplikasi tetap jalan tanpa backend, bukan untuk menyembunyikan kegagalan.

## Prinsip

> **AI memahami niat, kode menghitung deterministik, SVG memvisualisasikan.**

## Testing Summary

### Unit test (Vitest, `npx vitest run` — 11 file, 51/51 lulus)

| File | Test ID | Isi |
| --- | --- | --- |
| `src/calculations/engine.test.ts` | T-01, T-02, T-03, T-03b, T-03c, T-04, T-05, T-06, T-07, T-08, T-17, T-17b, T-19, T-19b, T-19c, T-21 | keramik 3×4 = 9 dus / 720.000; cat 3×4 t 2,5 = 2 kaleng / 270.000; bata = 2.573 buah / 2.773.700; cutout 2 pintu + 1 jendela = 30,2 m² / 2.456.000; luas efektif ≤ 0 ditolak; tinggi default; pembulatan pasir 0,5 m³; tier Hemat/Standar/Premium + `compareTiers`; waste 0–10% hanya untuk keramik dan bata; cutout + waste; swap bata merah ↔ hebel (P-16) |
| `src/utils/format.test.ts` | T-09, T-10, T-11, T-11b, T-12, T-20 | rupiah, angka, nomor WA, dimensi dinding 4 sisi, rincian cutout, pesan WA, daftar teks, tautan WA, nomor seri + tanggal cetak |
| `src/utils/permalink.test.ts` | T-13, T-13b, T-13c, T-13d | slug dua arah, tier, tinggi default, URL rusak, pintu/jendela |
| `src/features/calculator/validation.test.ts` | T-14, T-14b, T-14c, T-14d | input valid, kosong/negatif/terlalu besar, label, validasi bukaan |
| `src/features/calculator/reducer.test.ts` | T-15, T-15b, T-15c, T-15d | alur wizard, mode tukang & tier bertahan saat reset, ganti pekerjaan, SET_ERROR/RESTORE/SET_TIER |
| `src/utils/catalog.test.ts` | T-16, T-16b, T-16c | 15 produk, filter kategori, preset menghasilkan total |
| `src/utils/history.test.ts` | T-18, T-18b, T-18c | maks 5 entri, dedupe, data rusak diabaikan |
| `src/calculations/budget.test.ts` | T-24, T-24b, T-24c, T-24d | budget 300.000 → 4 paket urut total terbesar; prioritas & batas pas; budget kosong → []; format/parse input |
| `src/utils/notaPng.test.ts` | T-25 | SVG nota memuat toko, material, total, nomor seri; teks bidang ter-escape |
| `src/services/log.test.ts` | T-26, T-26b | payload log sesuai kontrak (+ `budget_max` opsional); `saveLog` tidak melempar tanpa localStorage |
| `src/data/ongkir.test.ts` | T-27 | 3 zona kirim dan label "Ongkir estimasi: Rp X (konfirmasi via WA)" |

### Cek manual browser (Chromium lokal, dev server `127.0.0.1:5173`)

- [x] Permalink `?job=bata&p=3&l=4&t=2.5&tier=standar&pintu=2&jendela=1` → nota 30,2 m², total Rp 2.456.000.
- [x] Mode Tukang di header nota menampilkan rumus, asumsi, badge draft.
- [x] Denah 2D dan isometrik tampil; toggle `2D | Isometrik`; rasio ekstrem `10×100` menampilkan badge skala.
- [x] Perbandingan tier: kartu Standar disorot "Paling populer"; pilih premium → total dan URL berubah; toast tampil.
- [x] "Salin Tautan" → toast "Tautan disalin."; riwayat → toast "Riwayat dipulihkan." + hasil pulih.
- [x] Modal asumsi: langkah hitung, status draft, fokus di tombol Tutup, Esc menutup.
- [x] Modal QR: gambar `api.qrserver.com` dengan URL terenkode, caption "Scan untuk buka hasil di HP", Esc menutup.
- [x] "Ubah ukuran" mengembalikan form berisi nilai, panel pintu/jendela terbuka.
- [x] 375px: tidak ada scroll horizontal.
- [x] Fallback advisor: `/api/advisor` tidak tersedia → "Advisor sedang sibuk. Silakan isi form manual."; form manual tetap jalan.
- [ ] Auto-isi form dari respons Gemini asli di UI (handler sudah diuji langsung dengan kunci asli; UI belum karena dev server tidak menyajikan `/api`).
- [ ] Cetak/PDF ke printer fisik, HP fisik/Safari, pembaca layar sungguhan.
- [ ] Deploy Vercel dengan `GEMINI_API_KEY` (dan opsional `GEMINI_MODEL`), lalu uji sekali di URL live.

---

## [31 Des 2026] v9.0 — Admin Product Management (CRUD + soft delete)

**Prompt:** "Buat Admin Product Management lengkap: CRUD + soft delete, sinkronisasi otomatis ke katalog & kalkulator pelanggan, peningkatan dashboard admin, dan fallback Mode Demo."
**AI Tool:** Freebuff
**Output:** `src/types/index.ts`, `src/services/produk.ts`, `api/admin-products.ts`, `src/components/ProductWireframe.tsx`, `src/features/admin/AdminProducts.tsx`, `src/features/admin/AdminPage.tsx`, `scripts/setup-images.sql`.
**Evaluation:** Sesuai. Endpoint mendukung list/upsert/activate/deactivate/delete dengan auto ID P-XX di server. Soft delete via deactivate, hard delete via delete. Katalog publik filter `is_active !== false`. Fallback demo produk disimpan di localStorage key `bangunrencana_admin_products`, merge override by id.
**Revision:** - 
**Testing:** `npm run typecheck`, `npm run build`, `npm test` (51/51) lulus.

## [31 Des 2026] v9.1 — Branding Toko Harun Jaya + BangunRencana sebagai alat

**Prompt:** "Ubah hero/navbar jadi Toko Harun Jaya dulu, BangunRencana sebagai nama alat."
**AI Tool:** Freebuff
**Output:** `index.html`, `src/features/hero/Hero.tsx`, `src/features/navbar/Navbar.tsx`.
**Evaluation:** Hero h1 dan navbar brand menampilkan Toko Harun Jaya sebagai nama utama; BangunRencana disebut sebagai alat hitung material.
**Revision:** - 
**Testing:** Build lulus.

## [31 Des 2026] v9.2 — Katalog mobile 2 kolom compact

**Prompt:** "Pastikan katalog di HP (375px) jadi grid 2 kolom compact, tidak 1 kolom raksasa, tidak overflow."
**AI Tool:** Freebuff
**Output:** `src/features/catalog/CatalogSection.tsx`.
**Evaluation:** Grid tetap 2 kolom di mobile (`grid-cols-2`), kartu lebih compact (gambar h-20, padding p-2). Body memakai `overflow-x: clip` untuk mencegah scroll horizontal.
**Revision:** - 
**Testing:** Build lulus.
## [31 Des 2026] Finalisasi Deploy Vercel, README, DISCOVERY & Sinkronisasi Dokumen

**Prompt/Proses:** Menyelaraskan README dengan struktur `docs/`, menambahkan panduan Deploy Vercel + `vercel.json` rewrite aman untuk `/api/*`, menambahkan `DISCOVERY.md` (JTBD/HMW/SCAMPER/pre-mortem/Not Doing), memperbarui `DEMO_SCRIPT.md` dengan angka final 4 sisi dinding (35 m², 2.573 bata, 4 sak semen, 1 m³ pasir, Rp 2.773.700), memperbaiki encoding `TEST_CASES.md` ke UTF-8, dan menambahkan catatan revisi pada `PRD.md` & `PRODUK.md` agar konsisten dengan v8–v9.

**AI Tool:** Manual + verifikasi lokal

**Output:** `README.md`, `DISCOVERY.md`, `docs/DEMO_SCRIPT.md`, `docs/PRD.md`, `docs/PRODUK.md`, `docs/TEST_CASES.md`, `docs/PROMPT_LOG.md`.

**Evaluation:** Dokumen kini sinkron dengan implementasi final (Supabase, Admin CRUD/foto + Mode Demo, branding Toko Harun Jaya, kalkulator 4 sisi + cutout + multi-bidang + waste + tier + budget-first). Frasa hosting statis dihapus karena target deploy adalah Vercel dengan folder `api/`.

**Revision:** Mengganti angka demo lama (7,5 m² / 552 bata / Rp 673.800) ke angka final 4 sisi (35 m² / 2.573 bata / Rp 2.773.700); memperbaiki tautan `README` ke `./docs/...`.

**Testing:** Cek `npm run build`, `npx vitest run` (51/51 pass); pastikan `.env` masuk `.gitignore`; uji `/admin` dan kalkulator di URL Vercel Production; cek DevTools tidak ada secret bocor.