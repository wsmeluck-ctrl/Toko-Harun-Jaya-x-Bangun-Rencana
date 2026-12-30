# Demo Script — BangunRencana (5 menit)

Siapkan sebelum mulai:
- Buka URL live di browser (atau `http://127.0.0.1:5173/` jika lokal).
- Buka tab kedua: WhatsApp Web / HP dengan nomor toko (opsional, jangan kirim ke nomor asli
  placeholder).
- Pastikan zoom browser 100%.

## 0:00–0:40 — Pembukaan (masalah)

"Toko Harun Jaya di Jatinom, Klaten. Pelanggan sering chat: 'kalau kamar 3×4 butuh berapa dus
keramik?' Pertanyaan seperti ini diulang terus. Pemilik rumah bingung hitung; pemilik toko
capek menjawab satu per satu."

"BangunRencana menjawab itu: hitung material, lihat nota, kirim ke WhatsApp toko."

## 0:40–1:30 — Hero dan ide visual

Scroll di hero:
- Tunjukkan latar **dot grid** (blueprint) dan **nota contoh** dinding 3×4 di kanan/bawah.
- "Ini bukan ilustrasi. Ini output kalkulator dengan rumus yang sama: 552 bata, 1 sak semen,
  0,5 m³ pasir, total Rp 673.800."
- Sebut singkat: satu warna aksen (safety orange), border tipis, tanpa efek berat.

## 1:30–2:45 — Wizard 3 langkah (demo utama)

1. Klik **"Dinding 3×4"** di "Coba cepat". Nota langsung muncul, URL berubah jadi
   `?job=bata&p=3&l=4&t=2.5`.
2. Tunjukkan nota: header toko, dimensi, luas dinding 7,5 m² (tekan: rumus dinding pakai
   panjang × tinggi), tabel material dengan angka monospace, total di blok oranye.
3. Buka **"Lihat asumsi"**. Lalu klik **"Mode Tukang"**: rumus `ceil(p × t × 70 × 1,05)`,
   asumsi, status validasi `draft`. "Semua rumus masih draft, jujur, menunggu validasi
   pemilik toko."
4. Tunjukkan **pratinjau bubble WhatsApp** dan tombol hijau **Kirim ke WhatsApp** (buka di tab,
   jangan kirim). Jelaskan pesan sudah terformat: judul pekerjaan, ukuran, daftar belanja, total.
5. Klik **"Ubah ukuran"** → kosongkan Panjang → klik **Hitung** → muncul "Panjang dinding wajib
   diisi." Isi lagi 3, 4, 2,5 → Hitung.
6. Klik **"Salin Daftar"** → label berubah "Tersalin", kembali setelah 2 detik.

## 2:45–3:30 — Preset lain + permalink

- Klik **"Kamar Mandi 2×2"** → 3 dus keramik, 1 sak perekat, 1 kemasan nat, Rp 275.000.
- Copy URL, buka tab baru, tempel → hasil muncul lagi (permalink + localStorage).
- Refresh halaman → state tetap.

## 3:30–4:10 — Katalog, toko, mobile

- Scroll ke **Katalog**: 15 produk, klik filter **"Cat"** → 2 produk. "Tanpa foto palsu;
  placeholder jujur; semua harga berlabel Simulasi."
- Scroll ke **Toko**: alamat, jam buka, area kirim, tombol WA, Google Maps.
- (Jika bisa) tampilkan lebar 375px: CTA WhatsApp melayang di kanan bawah.

## 4:10–4:45 — AI Advisor (opsional) + kejujuran angka

- Tulis di kotak cerita: "Mau cat kamar 3x4, tinggi 3 meter" → **Baca cerita**.
  Jika API aktif: form terisi otomatis (Pengecatan, 3, 4, 3); pengguna tetap klik Hitung.
  "AI hanya membaca cerita dan mengisi parameter. Hitungan tetap JavaScript."
- Jika API mati: tunjukkan pesan fallback dan form manual tetap jalan. "Ini sengaja: fitur inti
  tidak bergantung pada AI."

## 4:45–5:00 — Penutup

"Yang sudah jalan: wizard 3 langkah, 3 preset, validasi, nota, Mode Tukang, WA, salin, cetak,
permalink, localStorage, katalog, info toko. 25 unit test lulus. Yang belum: harga masih
simulasi, nomor WA masih placeholder, rumus masih draft — semuanya menunggu wawancara pemilik
toko. Terima kasih."

## Rencana cadangan

- **Internet mati:** pakai `npm run dev` lokal, sudah ada di laptop. Google Fonts akan jatuh ke
  font sistem; tidak masalah.
- **WhatsApp tidak bisa dibuka:** cukup tunjukkan URL `wa.me` di status bar dan bubble pratinjau.
- **Waktu mepet:** lewati bagian katalog dan AI; sisakan wizard + Mode Tukang + WA + salin.

## Latihan

Latihan 3 kali dengan stopwatch. Target: demo utama (bagian 1:30–2:45) selesai di bawah 75 detik.
