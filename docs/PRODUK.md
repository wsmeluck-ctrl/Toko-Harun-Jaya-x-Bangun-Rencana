# PRODUK — BangunRencana

**Untuk:** Toko Harun Jaya, Jl. Jatinom KM 1, Klaten, Jawa Tengah  
**Tagline:** Rencanakan renovasi, hitung materialnya, kirim ke toko.

> **Catatan Revisi (Final v8–v9):** Dokumen ini memuat ringkasan produk awal. Implementasi final menambahkan Supabase + Vercel Serverless `/api/*`, Admin `/admin` (CRUD produk, upload foto, info toko, fallback Mode Demo), multi-bidang 1–4, budget-first, cutout pintu/jendela, waste slider, perbandingan tier Hemat/Standar/Premium, serta branding Toko Harun Jaya sebagai identitas utama.

## Masalah

Pemilik rumah di Klaten yang mau renovasi kecil tidak tahu berapa material yang dibutuhkan. Mereka chat berulang kali ke toko: "kalau kamar 3×4 butuh berapa dus keramik?" atau "dinding 3×4 butuh berapa bata?". Pemilik toko juga harus menjawab pertanyaan yang sama berulang.

## HMW

How might we membantu pemilik rumah di Klaten mendapatkan daftar material dan perkiraan biaya untuk renovasi kecil tanpa menghitung sendiri dan tanpa chat berulang ke toko?

## Solusi

Landing page berisi kalkulator 3 langkah:

1. Pilih pekerjaan: keramik lantai, pengecatan dinding, atau pasangan bata.
2. Masukkan ukuran (meter) atau pakai preset; opsional multi-bidang (1–4), cutout pintu/jendela, waste slider, tier paket, atau mode budget-first.
3. Lihat nota: jumlah material, harga satuan, subtotal, total, asumsi, denah SVG 2D/isometrik.
4. Kirim daftar ke WhatsApp Toko Harun Jaya, salin ke clipboard, cetak nota/work order/checklist, atau simpan PNG.

## Nilai utama

- **Painkiller untuk pembeli:** dari bingung ke daftar belanja dalam kurang dari 1 menit.
- **Painkiller untuk toko:** pesan WA masuk sudah terformat (material, jumlah, satuan, subtotal) + admin untuk kelola katalog/harga/foto.
- **Jujur:** angka dari rumus yang bisa dilihat (Mode Tukang + modal asumsi), harga berlabel simulasi, status rumus draft.

## Cakupan MVP & Final

- Hero dengan identitas **Toko Harun Jaya** + contoh nota nyata (dinding 4 sisi ruangan 3×4 t 2,5 m: 35 m², 2.573 bata, Rp 2.773.700) — bukan ilustrasi.
- Wizard 3 langkah dengan preset, validasi, permalink, localStorage.
- Mode Awam / Mode Tukang; perbandingan tier Hemat/Standar/Premium; multi-bidang; cutout; waste slider; budget-first.
- Pratinjau pesan WhatsApp (bubble) + tombol WA, Salin, Cetak, PNG nota, tampilan pemilik toko.
- Katalog 15 produk (compact 2 kolom di HP), filter 8 kategori, badge Simulasi.
- Info toko: alamat, jam buka, area kirim, WA, Google Maps.
- AI Advisor opsional: cerita bahasa alami → mengisi form. Hitungan tetap oleh kalkulator.
- Admin `/admin`: password gate, ringkasan log, CRUD produk + soft delete, upload foto, info toko; fallback Mode Demo.

## Not Doing (awal) & Penyesuaian Final

| Tidak dilakukan (awal) | Status di Final v8–v9 / Alasan |
|---|---|
| Login/akun pelanggan | Tetap tidak ada untuk pelanggan; admin toko cukup password gate server-side. |
| Database | **Ditambahkan di v8–v9**: Supabase (`produk`, `store`, `log_kalkulator`, storage gambar) dengan RLS + fallback Mode Demo lokal. |
| Pembayaran online | Tetap tidak ada; transaksi di toko/WA. |
| Harga real-time | Tetap simulasi sampai dikonfirmasi pemilik toko via WA/admin. |
| Foto produk | **Ditambahkan di v9**: upload manual lewat `/admin` (kompresi WebP); fallback wireframe SVG jika belum ada foto. |
| Desain ruangan/blueprint | **Ditambahkan sebagian**: SVG denah 2D & isometrik (0 KB library) untuk konfirmasi ukuran; tanpa 3D/Three.js berat. |
| Chatbot bebas | Tetap tidak; AI hanya ekstraksi niat, angka dihitung deterministik. |

## Asumsi yang harus diuji

1. Pengguna paham istilah "panjang ruangan", "lebar ruangan", dan "tinggi dinding" tanpa penjelasan tambahan.
2. Harga simulasi cukup dekat dengan harga asli sehingga tidak menyesatkan (perlu wawancara pemilik toko dan update `price_status` ke `confirmed`).
3. Rumus draft (waste 5%, 70 bata/m², 0,1 sak/m², dinding 4 sisi, cutout 1,8/1,2 m²) sesuai kebiasaan tukang di Klaten.
4. Nomor WhatsApp placeholder `6281234567890` diganti nomor toko sebelum dipakai.
5. Pengguna mau mengirim pesan WA setelah melihat nota.

## Langkah berikutnya (di luar MVP)

- Wawancara pemilik toko: harga asli, nomor WA, kebiasaan tukang.
- Validasi rumus oleh tukang/pemilik toko → ubah `validation_status` ke `validated`.
- Ukur: berapa yang menekan WA setelah menghitung.