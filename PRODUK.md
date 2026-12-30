# PRODUK — BangunRencana

**Untuk:** Toko Harun Jaya, Jl. Jatinom KM 1, Klaten, Jawa Tengah
**Tagline:** Rencanakan renovasi, hitung materialnya, kirim ke toko.

## Masalah

Pemilik rumah di Klaten yang mau renovasi kecil tidak tahu berapa material yang dibutuhkan.
Mereka chat berulang kali ke toko: "kalau kamar 3×4 butuh berapa dus keramik?" Pemilik toko
juga harus menjawab pertanyaan yang sama berulang.

## HMW

How might we membantu pemilik rumah di Klaten mendapatkan daftar material dan perkiraan biaya
untuk renovasi kecil tanpa menghitung sendiri dan tanpa chat berulang ke toko?

## Solusi

Landing page berisi kalkulator 3 langkah:

1. Pilih pekerjaan: keramik lantai, pengecatan dinding, atau pasangan bata.
2. Masukkan ukuran (meter) atau pakai salah satu dari 3 preset.
3. Lihat nota: jumlah material, harga satuan, subtotal, total, asumsi.
4. Kirim daftar ke WhatsApp Toko Harun Jaya, salin ke clipboard, atau cetak.

## Nilai utama

- **Painkiller untuk pembeli:** dari bingung ke daftar belanja dalam kurang dari 1 menit.
- **Painkiller untuk toko:** pesan WA masuk sudah terformat (material, jumlah, satuan, subtotal).
- **Jujur:** angka dari rumus yang bisa dilihat (Mode Tukang), harga berlabel simulasi.

## Cakupan MVP

- Hero dengan contoh nota nyata (dinding 3×4) — bukan ilustrasi.
- Wizard 3 langkah dengan preset, validasi, permalink, localStorage.
- Mode Awam / Mode Tukang.
- Pratinjau pesan WhatsApp (bubble) + tombol WA, Salin, Cetak.
- Katalog 15 produk, filter 8 kategori, semua berlabel "Simulasi".
- Info toko: alamat, jam buka, area kirim, WA, Google Maps.
- AI Advisor opsional: cerita bahasa alami → mengisi form. Hitungan tetap oleh kalkulator.

## Not Doing

| Tidak dilakukan | Alasan |
|---|---|
| Login / akun | Tidak perlu untuk hitung lalu kirim WA. |
| Database | Tidak ada data yang perlu disimpan di server. |
| Pembayaran online | Transaksi tetap di toko. |
| Harga real-time | Harga belum dikonfirmasi pemilik toko; semua simulasi. |
| Foto produk | Tidak ada foto asli; placeholder jujur lebih baik daripada foto palsu. |
| Desain ruangan / blueprint | Menambah cakupan, tidak menyelesaikan masalah hitung material. |
| Chatbot bebas | Risiko AI menghitung salah; AI hanya mengisi parameter. |

## Asumsi yang harus diuji

1. Pengguna paham istilah "panjang dinding" dan "tinggi dinding" tanpa penjelasan tambahan.
2. Harga simulasi cukup dekat dengan harga asli sehingga tidak menyesatkan (perlu wawancara
   pemilik toko dan update `price_status` ke `confirmed`).
3. Rumus draft (waste 5%, 70 bata/m², 0,1 sak/m²) sesuai kebiasaan tukang di Klaten.
4. Nomor WhatsApp placeholder `6281234567890` diganti nomor toko sebelum dipakai.
5. Pengguna mau mengirim pesan WA setelah melihat nota.

## Langkah berikutnya (di luar MVP)

- Wawancara pemilik toko: harga asli, nomor WA, kebiasaan tukang.
- Validasi rumus oleh tukang/pemilik toko → ubah `validation_status` ke `validated`.
- Ukur: berapa yang menekan WA setelah menghitung.
