# TEST CASES — BangunRencana

Jalankan: `npx vitest run` (51 test, 11 file). Build: `npm run build`.

## Unit test otomatis

| ID | File | Yang diuji | Expected |
|---|---|---|---|
| T-01 | `src/calculations/engine.test.ts` | Keramik 3×4 | 9 dus, 2 sak perekat, 1 kemasan nat, total Rp 720.000; pintu/jendela tidak mengurangi |
| T-02 | `engine.test.ts` | Pengecatan 3×4, t 2,5 | Dinding 4 sisi 35 m², 2 kaleng, total Rp 270.000 |
| T-03 | `engine.test.ts` | Pasangan bata 3×4, t 2,5 | 2.573 bata, 4 sak semen, 1 m³ pasir, total Rp 2.773.700 |
| T-03b | `engine.test.ts` | Cutout 2 pintu + 1 jendela | Efektif 30,2 m²; 2.220 bata, 4 sak, 1 m³, total Rp 2.456.000; cat 2 kaleng |
| T-03c | `engine.test.ts` | Luas efektif ≤ 0 | Melempar `RangeError` |
| T-04 | `engine.test.ts` | Keramik 2×2 (preset) | 3 dus, 1 sak, 1 kemasan, total Rp 275.000 |
| T-05 | `engine.test.ts` | Tanpa `t` | Tinggi default 2,5 m dipakai; luas 35 m² |
| T-06 | `engine.test.ts` | Pembulatan pasir | Selalu ke 0,5 m³ ke atas (0,5 / 1 / 1,5 m³ pada 25 / 50 / 75 m²) |
| T-07 | `engine.test.ts` | Ukuran 1×1 | Setiap material minimal 1 unit, bilangan bulat |
| T-08 | `engine.test.ts` | Integritas data | Semua formula punya produk; subtotal = jumlah × harga; total = jumlah subtotal; status `draft` |
| T-17 | `engine.test.ts` | Tier harga | Keramik 3×4: Hemat 503.000 / Standar 720.000 / Premium 1.040.000; jumlah material sama |
| T-17b | `engine.test.ts` | `compareTiers` bata 3×4 | 2.329.750 / 2.773.700 / 3.617.600 |
| T-09 | `src/utils/format.test.ts` | `formatRp` | "Rp 52.000", "Rp 2.773.700", "Rp 720.000", "Rp 900" |
| T-10 | `format.test.ts` | `formatQty`, `formatWA` | "2,5", "0,5", "2.573"; nomor 08/+62/62 → "6281234567890" |
| T-11 | `format.test.ts` | `formatPesanWA` bata 3×4 | "Dinding 4 sisi · (3+4)×2×2,5 m · Luas 35 m²", "Luas dinding efektif: 35 m²", 3 baris material, total Rp 2.773.700 |
| T-11b | `format.test.ts` | Cutout di pesan | "Luas 35 m² − 2 pintu (3,6 m²) − 1 jendela (1,2 m²) = 30,2 m²"; tanpa bukaan → null |
| T-12 | `format.test.ts` | `formatDaftarTeks`, `buatTautanWA` | Daftar teks rapi; tautan `https://wa.me/6281234567890?text=...` |
| T-13 | `src/utils/permalink.test.ts` | Slug + roundtrip | `?job=keramik&p=3&l=4&tier=standar`, `?job=bata&p=3&l=4&t=3&tier=premium` kembali benar |
| T-13b | `permalink.test.ts` | Default URL | `t` default 2,5; tier tak dikenal → standar |
| T-13c | `permalink.test.ts` | URL rusak | kosong/tanpa job/p=0/negatif/abc/>200/pintu=-1/jendela=1.5 → null |
| T-13d | `permalink.test.ts` | Pintu & jendela | Ditulis hanya bila > 0; roundtrip benar |
| T-14 | `src/features/calculator/validation.test.ts` | Input valid | `{p:3,l:4}`; dinding → `{p,l,t,pintu:0,jendela:0}`; desimal koma diterima |
| T-14b | `validation.test.ts` | Input invalid | kosong → "wajib diisi"; -1/0 → "lebih dari 0"; abc → "harus berupa angka"; 201 → "maksimal 200" |
| T-14c | `validation.test.ts` | Label | Panjang lantai / Panjang ruangan / Lebar ruangan / Tinggi dinding |
| T-14d | `validation.test.ts` | Pintu/jendela | Valid 2 & 1; kosong → 0; pecahan/negatif ditolak; 6 pintu di 1×1 → error umum "melebihi luas dinding" |
| T-15 | `src/features/calculator/reducer.test.ts` | Alur wizard | pick → set dims → calculate → back → reset |
| T-15b | `reducer.test.ts` | Mode | Tukang bertahan saat reset; bisa kembali ke awam |
| T-15c | `reducer.test.ts` | Ganti job | Job beda → dimensi kosong; job sama → dimensi tetap |
| T-15d | `reducer.test.ts` | Error, restore, tier | SET_ERROR; RESTORE; SET_TIER mengganti tier & hasil; reset mempertahankan tier |
| T-16 | `src/utils/catalog.test.ts` | Data produk | 15 produk unik P-01..P-15, harga > 0, semua `simulation` |
| T-16b | `catalog.test.ts` | Kategori & filter | 8 kategori; filter "Cat" → P-06, P-07; kategori tak ada → kosong |
| T-16c | `catalog.test.ts` | Toko & preset | Data toko benar; 3 preset menghasilkan total 275.000 / 270.000 / 2.773.700 |
| T-18 | `src/utils/history.test.ts` | Riwayat maks 5 | Simpan 6 → tersisa 5, terbaru di depan |
| T-18b | `history.test.ts` | Dedupe | Id sama tidak dobel, dipindah ke depan; tier berbeda = id beda |
| T-18c | `history.test.ts` | Data rusak | JSON rusak → []; entri tidak valid diabaikan; `clearHistory` mengosongkan |
| T-19 | `engine.test.ts` | Waste slider | Bata 3×4 waste 0% → 2.450 buah / 2.663.000; waste 10% → 2.695 buah / 2.883.500; default = 5%; di luar 0–10% dibatasi |
| T-19b | `engine.test.ts` | Cakupan waste | Hanya keramik (4×4: 12 → 13 dus) dan bata; semen/pasir/nat/cat tetap |
| T-20 | `format.test.ts` | Nomor seri & tanggal cetak | `EST-2026-xxx` deterministik, beda per tier; tanggal memuat "Des 2026" |
| T-19c | `engine.test.ts` | Cutout + waste; keramik abaikan bukaan | Bata 3×4 + 2 pintu + 1 jendela: waste 0% → 2.114 / 2.360.600; 10% → 2.326 / 2.551.400; keramik sama dengan tanpa bukaan |
| T-21 | `engine.test.ts` | Swap bata merah ↔ hebel | Hebel 306 buah / 2.907.000; semen 4 sak; total 3.365.000; selisih +591.300; premium 4.202.000; P-04 tidak ikut |
| T-22 | `engine.test.ts` | Multi-bidang keramik 3×4 + 1×3 | 15 m², 2 bidang, 11 dus, 2 sak, 1 kemasan, total Rp 850.000 |
| T-22b | `engine.test.ts` | Multi-bidang dinding 3×4 + 1×3 t 2,5 + 1 pintu | 55 m² − 1,8 = 53,2 m²; 3.911 bata, 6 sak, 1,5 m³, total Rp 4.206.900; cat 4 kaleng Rp 540.000 |
| T-23 | `validation.test.ts` | Validasi multi-bidang | 2 bidang valid; bidang kosong → error `${id}-p`; 5 bidang ditolak |
| T-24 | `budget.test.ts` | Budget 300.000, semua prioritas | 4 paket urut: Kamar Mandi standar 275.000 (sisa 25.000), Cat standar 270.000, Kamar Mandi hemat 193.000, Cat hemat 180.000 |
| T-24b | `budget.test.ts` | Prioritas & batas budget | Prioritas keramik → 2 paket; 274.999 → hanya hemat; 275.000 → standar + hemat; 395.000 → premium + standar + hemat |
| T-24c | `budget.test.ts` | Budget kecil/kosong | 0 / negatif / 100.000 → []; bata 2.329.750 → hemat; 3.617.600 → premium, standar, hemat |
| T-24d | `budget.test.ts` | Format & parse budget | `500000` → "500.000"; `Rp 275.000` → 275000; `batasBudget(1234,9)` → 1234; NaN → 0 |
| T-25 | `notaPng.test.ts` | SVG nota PNG | Memuat toko, pekerjaan, material, total Rp 720.000, nomor seri; label bidang `Tamu <A & B>` ter-escape; multi-bidang Rp 850.000 |
| T-26 | `log.test.ts` | Payload log | `{job_type, areas, cutout, tier, total_estimate, timestamp}`; `budget_max` hanya bila diisi |
| T-26b | `log.test.ts` | `saveLog` tanpa localStorage | Resolve `true`, tidak melempar |
| T-27 | `ongkir.test.ts` | Zona kirim | Dalam Jatinom 10.000; Klaten Kota 25.000; Luar Klaten 50.000; label "Ongkir estimasi: Rp 25.000 (konfirmasi via WA)" |

## Cek manual di browser (Chromium lokal)

| Cek | Hasil |
|---|---|
| Permalink `?job=bata&p=3&l=4&t=2.5&tier=standar&pintu=2&jendela=1` → 30,2 m², Rp 2.456.000 | OK |
| Mode Tukang di header nota: rumus, koefisien, asumsi, badge draft | OK |
| Denah 2D (grid, dimensi berpanah, pintu/jendela, label luas) | OK |
| Denah isometrik (`2D \| Isometrik`) | OK |
| Rasio ekstrem 10×100 → badge "Skala tidak proporsional" | OK |
| Perbandingan tier: Standar disorot "Paling populer"; pilih premium → total & URL berubah | OK |
| Pratinjau pola: bata half-brick bond tampil | OK |
| "Salin Tautan" → toast "Tautan disalin." | OK |
| Riwayat terakhir: entri tersimpan; klik → toast "Riwayat dipulihkan." + hasil + URL pulih | OK |
| Modal "Lihat asumsi": langkah hitung, status draft, fokus awal di Tutup, Esc menutup | OK |
| Modal QR: gambar `api.qrserver.com` + URL terenkode, caption, Esc menutup | OK |
| "Ubah ukuran" → form berisi p=3, l=4, t=2.5, pintu=2, jendela=1; panel bukaan terbuka | OK |
| Advisor tanpa `/api` di dev → "Advisor sedang sibuk. Silakan isi form manual."; form manual jalan | OK |
| Handler `/api/advisor` dengan kunci Gemini asli (4 prompt) | 3 JSON valid (~0,9–1,1 dtk), 1 timeout 5 dtk → 500 `fallback: manual_form` |
| 375px: tidak ada scroll horizontal | OK |

## Cek manual v7–v9 (browser & production)

- [ ] Mode budget: ketik 300000, prioritas Semua → 4 kartu paket, urut total terbesar; klik "Terapkan paket ini" pada Kamar Mandi standar → nota Rp 275.000 + banner "Sisa budget Rp 25.000".
- [ ] Mode budget: budget 100.000 → pesan "Belum ada paket yang muat"; prioritas Pasangan Bata + 3.000.000 → hanya paket Hemat.
- [ ] Mode budget → ganti tier Premium → banner merah "Melebihi budget".
- [ ] Multi-bidang: tambah bidang 3×4 dan 1×3 (keramik) → 15 m² / 11 dus / Rp 850.000; hapus bidang; denah gabungan 2D dan isometrik.
- [ ] "Simpan Nota PNG" → file `nota-EST-2026-xxx.png` terunduh (atau share sheet di HP); cek isi gambar.
- [ ] "Tampilkan ke Pemilik Toko" → overlay layar penuh kontras tinggi; Esc dan tombol Tutup menutup; fokus awal di Tutup.
- [ ] Panel transparansi: SVG alur 5 langkah tampil; daftar 8 rumus berbadge draft; kartu "Kenapa harga simulasi?".
- [ ] Zona kirim: pilih Klaten Kota → "Ongkir estimasi: Rp 25.000 (konfirmasi via WA)" dan total + ongkir.
- [ ] Form ukur: konverter cm↔m dua arah; panduan mengukur bisa dibuka.
- [ ] Cetak masih 3 mode: nota rangkap dua, work order tukang, checklist.
- [ ] 375px tanpa scroll horizontal untuk semua tambahan; katalog grid 2 kolom compact; navigasi keyboard (Tab/Enter/Esc) di mode budget dan overlay.
- [ ] Log: setelah hitung, `localStorage['bangunrencana_log']` berisi payload terbaru (maks 20).
- [ ] Admin `/admin`: tanpa password → form; password salah → 401; password benar → dashboard tampil (data Supabase atau Mode Demo).
- [ ] Admin produk: tambah produk baru (P-16+), edit harga/status, toggle aktif/nonaktif, upload foto → tampil di katalog publik & kalkulator.
- [ ] Fallback Mode Demo: jika `/api/*` 404/503 atau tanpa serverless, banner `MODE DEMO (LOKAL)` muncul dan CRUD produk/upload lokal tetap jalan.
- [ ] Keamanan: DevTools Network/Sources tidak memuat `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD`; incognito insert `log_kalkulator` dengan anon key ditolak RLS.

## Belum diuji

- Auto-isi form dari respons Gemini asli di UI browser pada URL Vercel Production.
- Cetak nota ke printer fisik / "Save as PDF" di printer fisik.
- HP fisik (Chrome Android, Safari iOS), `navigator.share` asli di mobile.
- Pembaca layar sungguhan (axe/VoiceOver); atribut a11y sudah dipasang manual.
- Uji beban/rate limit endpoint admin & log di production.