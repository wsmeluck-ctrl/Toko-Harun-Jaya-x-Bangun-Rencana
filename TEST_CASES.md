# TEST CASES — BangunRencana

Jalankan: `npx vitest run` (25 test, 6 file).

## Unit test otomatis

| ID | File | Yang diuji | Expected |
|---|---|---|---|
| T-01 | `src/calculations/engine.test.ts` | Keramik 3×4 | 9 dus, 2 sak perekat, 1 kemasan nat, total Rp 720.000 |
| T-02 | `engine.test.ts` | Pengecatan 3×4, t 2,5 | 2 kaleng, total Rp 270.000 |
| T-03 | `engine.test.ts` | Pasangan bata 3×4, t 2,5 | 552 bata, 1 sak semen, 0,5 m³ pasir, total Rp 673.800 |
| T-04 | `engine.test.ts` | Keramik 2×2 (preset) | 3 dus, 1 sak, 1 kemasan, total Rp 275.000 |
| T-05 | `engine.test.ts` | Tanpa `t` | Tinggi default 2,5 m dipakai |
| T-06 | `engine.test.ts` | Pembulatan pasir | Selalu ke 0,5 m³ ke atas (0,5 / 1 / 1,5 m³) |
| T-07 | `engine.test.ts` | Ukuran 1×1 | Setiap material minimal 1 unit, bilangan bulat |
| T-08 | `engine.test.ts` | Integritas data | Semua formula punya produk; subtotal = jumlah × harga; total = jumlah subtotal; status `draft` |
| T-09 | `src/utils/format.test.ts` | `formatRp` | "Rp 52.000", "Rp 673.800", "Rp 720.000", "Rp 900" |
| T-10 | `format.test.ts` | `formatQty`, `formatWA` | "2,5", "0,5"; nomor 08/+62/62 → "6281234567890" |
| T-11 | `format.test.ts` | `formatPesanWA` bata 3×4 | Ada nama toko, job, dimensi, luas dinding 7,5 m², 3 baris material, total Rp 673.800 |
| T-12 | `format.test.ts` | `formatDaftarTeks`, `buatTautanWA` | Daftar teks rapi; tautan `https://wa.me/6281234567890?text=...` |
| T-13 | `src/utils/permalink.test.ts` | Slug + roundtrip | `?job=keramik&p=3&l=4`, `?job=bata&p=3&l=4&t=3` kembali benar |
| T-13b | `permalink.test.ts` | `t` tidak ada | Default 2,5 untuk cat/bata |
| T-13c | `permalink.test.ts` | URL rusak | kosong/tanpa job/p=0/negatif/abc/>200 → null |
| T-14 | `src/features/calculator/validation.test.ts` | Input valid | 3, 4 → `{p:3,l:4}`; desimal koma diterima; dinding butuh t |
| T-14b | `validation.test.ts` | Input invalid | kosong → "wajib diisi"; -1/0 → "lebih dari 0"; abc → "harus berupa angka"; 201 → "maksimal 200" |
| T-14c | `validation.test.ts` | Label | Panjang lantai / Panjang dinding / Tinggi dinding |
| T-15 | `src/features/calculator/reducer.test.ts` | Alur wizard | pick → set dims → calculate → back → reset |
| T-15b | `reducer.test.ts` | Mode | Tukang bertahan saat reset; bisa kembali ke awam |
| T-15c | `reducer.test.ts` | Ganti job | Job beda → dimensi kosong; job sama → dimensi tetap |
| T-15d | `reducer.test.ts` | Error & restore | SET_ERROR; RESTORE ke step result |
| T-16 | `src/utils/catalog.test.ts` | Data produk | 15 produk unik P-01..P-15, harga > 0, semua `simulation` |
| T-16b | `catalog.test.ts` | Kategori & filter | 8 kategori; filter "Cat" → P-06, P-07; kategori tak ada → kosong |
| T-16c | `catalog.test.ts` | Toko & preset | Data toko benar; 3 preset menghasilkan total 275.000 / 270.000 / 673.800 |

## Cek manual di browser (sudah dilakukan, Chromium lokal)

| Cek | Hasil |
|---|---|
| Hero tampil: dot grid, badge, headline, 2 CTA, nota contoh dinding 3×4 | OK |
| Preset Dinding 3×4 → nota total Rp 673.800, URL `?job=bata&p=3&l=4&t=2.5` | OK |
| Preset Kamar Mandi 2×2 → total Rp 275.000, URL `?job=keramik&p=2&l=2` | OK |
| Mode Tukang → rumus, asumsi, status `draft` tampil; tersimpan setelah refresh | OK |
| Mode Awam → "Lihat asumsi" bisa dibuka | OK |
| Picking job → form ukuran → Hitung → nota | OK |
| Validasi kosong: "Panjang dinding wajib diisi."; negatif: "harus lebih dari 0." | OK |
| Form diisi ulang saat "Ubah ukuran" | OK |
| Refresh dengan URL `?job=bata&p=3&l=4&t=3` → hasil Rp 772.800 dipulihkan | OK |
| Tombol Salin Daftar (klik nyata) → label "Tersalin" lalu kembali setelah 2 detik | OK |
| Pratinjau bubble WA `#DCF8C6` tampil; tautan WA berisi pesan terformat | OK |
| Katalog: filter "Cat" → "Menampilkan 2 produk", 2 kartu | OK |
| AI Advisor tanpa `/api` lokal → pesan "Asisten AI sedang tidak tersedia...", form manual tetap jalan | OK |
| Lebar 375px: scrollWidth 360 < 375 (tanpa scroll horizontal); CTA WA melayang tampil | OK |
| Lebar 1280px: hero 2 kolom, hasil 2 kolom (nota + aksi), CTA WA melayang tersembunyi | OK |
| Console: hanya 404 `/api/advisor` saat tes advisor lokal (wajar, serverless tidak jalan di Vite dev) | OK |

## Belum diuji

- Cetak nota di printer / "Save as PDF" (stylesheet print sudah ada, belum dicoba).
- HP fisik (Chrome Android, Safari iOS).
- Gemini asli (belum ada `GEMINI_API_KEY`); hanya fallback yang teruji.
- Warna/ kontras dengan alat ukur (dihitung manual dari rasio luminance, belum pakai axe).
