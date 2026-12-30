# PRD — BangunRencana

## 1. Ringkasan

BangunRencana adalah landing page + kalkulator material untuk **Toko Harun Jaya**, toko bangunan
UMKM di Jl. Jatinom KM 1, Klaten, Jawa Tengah.

Tagline: *Rencanakan renovasi, hitung materialnya, kirim ke toko.*

## 2. Masalah

Pemilik rumah di Klaten dan sekitar yang mau renovasi kecil bingung menghitung kebutuhan
material. Mereka harus chat berulang kali ke pemilik toko untuk tahu berapa dus keramik,
berapa kaleng cat, atau berapa bata yang perlu dibeli.

**Jobs To Be Done:**
When I mau renovasi kecil di rumah, I want to tahu jumlah material dan perkiraan biaya tanpa
harus tanya berulang, so I can langsung memesan ke toko dengan daftar yang jelas.

**How might we** membantu pemilik rumah di Klaten mendapatkan daftar material yang masuk akal
untuk renovasi kecil tanpa harus menghitung sendiri atau chat berulang ke toko?

## 3. Pengguna

- Pemilik rumah di Klaten dan sekitar, renovasi skala kecil (kamar mandi, kamar, dinding).
- Pemilik toko (Toko Harun Jaya) yang menerima pesan WhatsApp berisi daftar belanja yang rapi.

## 4. Alur utama

`Pilih pekerjaan → Input dimensi → Hitung → Lihat nota → Kirim WhatsApp`

3 jenis pekerjaan:

1. **Keramik lantai** — keramik, semen perekat, nat.
2. **Pengecatan dinding** — cat interior 2 lapis.
3. **Pasangan bata** — bata merah, semen, pasir pasang.

## 5. Prinsip produk

- **AI tidak menghitung.** AI (Gemini) hanya membaca cerita pelanggan dan mengisi parameter
  ukuran. Semua hitungan dilakukan JavaScript di `engine.ts`.
- **Jujur soal angka.** Semua rumus berlabel `draft`, harga berlabel `simulasi`, katalog tanpa
  foto palsu.
- **Satu jalur keluar:** WhatsApp toko, dengan pesan yang sudah terformat.

## 6. Cakupan MVP

- Landing page: Navbar, Hero (dengan contoh nota), Cara Kerja, Kalkulator, Katalog, Info Toko, Footer.
- Wizard 3 langkah: pilih pekerjaan → input ukuran → hasil berupa nota.
- Quick preset: Kamar Mandi 2×2, Cat Kamar 3×4, Dinding 3×4.
- Validasi input (kosong, negatif, nol, bukan angka, > 200 m).
- Mode Tukang: tampilkan rumus, asumsi lengkap, status validasi `draft`.
- Tombol: Kirim ke WhatsApp, Salin Daftar, Cetak Nota, Hitung Ulang, Ubah ukuran.
- Permalink `?job=keramik|cat|bata&p=&l=&t=` dan localStorage.
- Katalog 15 produk dengan filter kategori.
- AI Advisor opsional (`POST /api/advisor`) dengan fallback ke form manual.
- PWA tidak termasuk.

### Not Doing

- Akun, login, database: tidak perlu untuk satu alur hitung dan kirim WA.
- Pembayaran online: transaksi tetap di toko/WA.
- Harga real-time: harga masih simulasi sampai wawancara pemilik toko.
- Cetak biru/desain ruangan, foto produk: menambah beban tanpa memecahkan masalah utama.
- Framework berat (Framer Motion, Redux, React Router, UI kit): satu halaman, state cukup
  `useReducer`.

## 7. Arsitektur teknis

- Vite 5 + React 18 + TypeScript strict, Tailwind CSS 3.4, Lucide React, Vitest.
- Path alias `@/` → `src/`.
- `src/formulas/registry.ts` — registry rumus (7 rumus).
- `src/calculations/engine.ts` — mesin hitung.
- `src/features/calculator/` — wizard (`reducer.ts`, `validation.ts`, komponen).
- `src/utils/` — format, permalink, storage, katalog.

### 7.7 AI Advisor (`/api/advisor`)

- Vercel Serverless Function (`api/advisor.ts`), metode POST, body `{ "text": "..." }`
  (5–500 karakter).
- Env: `GEMINI_API_KEY` (aturan Vercel, bukan `VITE_`).
- Model: `gemini-2.0-flash`, `responseMimeType: application/json`, suhu 0,2, timeout 12 detik
  di server + 15 detik di klien.
- System prompt meminta JSON:
  `{ "job_type": "keramik_lantai" | "pengecatan" | "pasangan_bata" | null, "p": number|null, "l": number|null, "t": number|null, "balasan": string }`.
  Prompt melarang AI menghitung jumlah material atau harga.
- Klien (`src/features/advisor/AdvisorBox.tsx`) memvalidasi angka (0 < x ≤ 200). Bila parameter
  lengkap, form kalkulator diisi otomatis dan pengguna tetap menekan **Hitung**.
- Bila API gagal/timeout/tanpa kunci: tampil pesan error, form manual tetap jalan.
- Kode error: 400 `too_short`/`too_long`/`bad_request`, 405, 502 `upstream_error`/`bad_response`,
  503 `not_configured`, 504 `timeout`.

## 8. Design system

- Palet: `#F97316` (primary), `#EA580C` (primary-600), `#1F2937` (dark), `#374151` (body),
  `#6B7280` (muted), `#E5E7EB` (line), `#FAFAF9` (background), `#25D366` (WA), `#DC2626` (error).
- Font: Plus Jakarta Sans (heading 600/700), Inter (body 400/500), monospace untuk angka teknis.
- Ide visual: **blueprint** — dot grid di hero, stripe diagonal oranye-hitam sebagai divider,
  nomor langkah monospace besar, border 1px, `rounded-lg`, `tabular-nums` untuk harga.
- Kontras: teks tombol oranye memakai `text-dark` di atas `bg-primary`; tombol WA memakai
  `text-dark` di atas `#25D366`; teks kecil tidak memakai oranye di atas putih.
- Tanpa gradient latar, glassmorphism, blob, emoji ikon, `shadow-lg`, `rounded-2xl`.

## 9. Metrik keberhasilan (asumsi yang perlu diuji)

- Pengunjung bisa menyelesaikan 3 langkah tanpa bantuan.
- Minimal 1 dari 4 pengguna hasil menekan "Kirim ke WhatsApp".
- Pemilik toko menerima pesan yang bisa langsung dipakai untuk menyiapkan barang.
