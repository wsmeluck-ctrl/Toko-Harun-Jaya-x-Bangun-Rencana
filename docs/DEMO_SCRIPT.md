# Demo Script — Toko Harun Jaya × BangunRencana (5 menit)

Siapkan sebelum mulai:
- Buka URL live Vercel di browser (atau `http://127.0.0.1:5173/` jika lokal).
- Siapkan tab kedua WhatsApp Web / HP (opsional; jangan kirim ke nomor placeholder).
- Pastikan zoom browser 100%.

## 0:00–0:40 — Pembukaan (masalah)

"Toko Harun Jaya di Jatinom, Klaten. Pelanggan sering chat: 'kalau kamar 3×4 butuh berapa dus keramik?' atau 'dinding 3×4 butuh berapa bata?'. Pertanyaan seperti ini diulang terus. Pemilik rumah bingung hitung; pemilik toko capek menjawab satu per satu."

"BangunRencana—alat hitung material dari Toko Harun Jaya—menjawab itu: hitung material, lihat nota, kirim ke WhatsApp toko."

## 0:40–1:30 — Hero, identitas & ide visual

Scroll di hero:
- Tunjukkan identitas **Toko Harun Jaya** (Jl. Jatinom KM 1, Klaten) sebagai wajah utama, dengan BangunRencana sebagai nama alat hitungnya.
- Tunjukkan latar **dot grid** (blueprint) dan **nota contoh** dinding 4 sisi ruangan 3×4 m tinggi 2,5 m di kanan/bawah.
- "Ini bukan ilustrasi. Ini output kalkulator dengan rumus yang sama: luas dinding 4 sisi 35 m² → 2.573 bata, 4 sak semen, 1 m³ pasir, total Rp 2.773.700."
- Sebut singkat: satu warna aksen (safety orange), border tipis, tanpa efek berat.

## 1:30–2:45 — Wizard 3 langkah (demo utama)

1. Klik **"Dinding 3×4"** di "Coba cepat". Nota langsung muncul, URL berubah jadi `?job=bata&p=3&l=4&t=2.5`.
2. Tunjukkan nota: header toko, dimensi 4 sisi `(3+4)×2×2,5 m`, luas dinding **35 m²**, tabel material dengan angka monospace, total di blok oranye (**Rp 2.773.700**).
3. Buka **"Lihat asumsi"**. Lalu klik **"Mode Tukang"**: rumus `ceil(luas × 70 × 1,05)`, asumsi, status validasi `draft`. "Semua rumus masih draft, jujur, menunggu validasi pemilik toko."
4. Tunjukkan **pratinjau bubble WhatsApp** dan tombol hijau **Kirim ke WhatsApp** (buka di tab, jangan kirim). Jelaskan pesan sudah terformat: judul pekerjaan, ukuran, daftar belanja, total.
5. Klik **"Ubah ukuran"** → kosongkan Panjang → klik **Hitung** → muncul error validasi. Isi lagi 3, 4, 2,5 → Hitung.
6. Klik **"Salin Daftar"** → label berubah "Tersalin", kembali setelah 2 detik.
7. (Opsional cepat) Tunjukkan input **cutout pintu/jendela** (mis. 2 pintu + 1 jendela → luas efektif 30,2 m² → 2.220 bata, total Rp 2.456.000) atau **multi-bidang** (3×4 + 1×3 = 15 m² → 11 dus keramik, Rp 850.000) jika waktu cukup.

## 2:45–3:30 — Preset lain + permalink

- Klik **"Kamar Mandi 2×2"** → 3 dus keramik, 1 sak perekat, 1 kemasan nat, **Rp 275.000**.
- Klik **"Cat Kamar 3×4"** → luas dinding 35 m², 2 kaleng cat, **Rp 270.000**.
- Copy URL, buka tab baru, tempel → hasil muncul lagi (permalink + localStorage).
- Refresh halaman → state tetap.

## 3:30–4:10 — Katalog compact, toko, mobile

- Scroll ke **Katalog**: tampilkan grid **2 kolom compact di 375px**, 15 produk, filter kategori (mis. **"Cat"** → 2 produk). "Tanpa foto palsu; wireframe/placeholder jujur; semua harga berlabel Simulasi."
- Scroll ke **Toko**: alamat, jam buka, area kirim, tombol WA, Google Maps.
- Tampilkan lebar 375px: CTA WhatsApp melayang di kanan bawah, tanpa horizontal overflow.

## 4:10–4:45 — AI Advisor (opsional) + Admin

- Tulis di kotak cerita: "Mau cat kamar 3x4, tinggi 3 meter" → **Baca cerita**.
  - Jika API aktif: form terisi otomatis (Pengecatan, 3, 4, 3); pengguna tetap klik Hitung. "AI hanya membaca cerita dan mengisi parameter. Hitungan tetap JavaScript."
  - Jika API mati: tunjukkan pesan fallback dan form manual tetap jalan. "Ini sengaja: fitur inti tidak bergantung pada AI."
- (Opsional jika waktu) Buka `/admin`: login password → ringkasan aktivitas, daftar produk (CRUD), upload foto, atau Mode Demo jika backend mati.

## 4:45–5:00 — Penutup

"Yang sudah jalan: kalkulator 4 sisi + cutout + multi-bidang, SVG 2D/isometrik, nota + Mode Tukang, WhatsApp, salin, cetak, permalink, localStorage, katalog compact 2 kolom, info toko, admin produk/foto dengan fallback Mode Demo. 51 unit test lulus. Yang belum: harga masih simulasi, nomor WA masih placeholder, rumus masih draft — semuanya menunggu wawancara/validasi pemilik toko. Terima kasih."

## Rencana cadangan

- **Internet mati:** pakai `npm run dev` lokal, sudah ada di laptop. Google Fonts akan jatuh ke font sistem; tidak masalah.
- **WhatsApp tidak bisa dibuka:** cukup tunjukkan URL `wa.me` di status bar dan bubble pratinjau, atau gunakan tombol Salin Daftar.
- **Admin gagal/404 serverless:** tunjukkan banner Mode Demo (localStorage) dan jelaskan fallback.
- **Waktu mepet:** lewati katalog detail dan AI; sisakan wizard + Mode Tukang + WA + salin.

## Latihan

Latihan 3 kali dengan stopwatch. Target: demo utama (bagian 1:30–2:45) selesai di bawah 75 detik.