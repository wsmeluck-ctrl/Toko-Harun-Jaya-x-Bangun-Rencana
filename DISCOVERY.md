# Product Discovery — Toko Harun Jaya × BangunRencana

## 1. Konteks & Pengguna
**Toko:** Toko Harun Jaya, Jl. Jatinom KM 1, Klaten, Jawa Tengah.  
**Pengguna utama:** Pemilik rumah awam di Jatinom & sekitar Klaten (persona: Pak Budi, 42 tahun) yang ingin renovasi kamar mandi, dinding, lantai, atau pagar skala kecil.  
**Pengguna sekunder:** Pemilik toko (Bu Sari/Harun) yang kewalahan menjawab pertanyaan berulang seputar jumlah material, harga, dan stok via WhatsApp.

## 2. Jobs To Be Done (JTBD)
- **Pelanggan:** *When* saya berencana renovasi kecil di rumah, *I want to* tahu berapa kebutuhan material dan perkiraan biayanya tanpa paham istilah teknik, *so I can* memesan ke Toko Harun Jaya lewat WhatsApp dengan yakin dan tidak salah beli/kekurangan.
- **Pemilik Toko:** *When* pelanggan bertanya via WhatsApp, *I want to* menerima daftar kebutuhan yang jelas dan terstruktur, *so I can* langsung cek stok/harga dan memproses pesanan tanpa bolak-balik tanya.

## 3. How Might We (HMW)
> **How might we** membantu pemilik rumah awam di sekitar Jatinom & Klaten memahami kebutuhan material dan estimasi biaya renovasi secara cepat dan terarah, sehingga mereka dapat berkomunikasi dengan toko bangunan lokal tanpa terhambat istilah teknis atau kebingungan hitungan?

*(Positif, berbasis temuan nyata, tidak menyebut solusi, cukup luas.)*

## 4. Divergensi Ide (SCAMPER / Constraint / Analogi)
1. Kalkulator material statis dengan rumus deterministik.
2. Katalog etalase + keranjang ala e-commerce ritel.
3. Chatbot AI bebas yang menghitung semuanya sendiri.
4. **Kalkulator + visual blueprint/isometric + nota fisik + checkout WhatsApp** *(dipilih)*.
5. AR pengukuran ruangan via kamera HP.
6. Papan kanban proyek renovasi multi-tahap.
7. “Buku Bon Juragan” digital untuk langganan tukang.
8. Paket siap kerja (bundle) per jenis renovasi.

## 5. Konvergensi & Evaluasi Arah
| Kriteria | Arah Dipilih: Kalkulator + Blueprint + WA | Kenapa menang |
|---|---|---|
| **User Value (Painkiller vs Vitamin)** | Painkiller | Menjawab langsung kebingungan hitung material & salah beli; 3 persona nyata: pemilik rumah, tukang, pemilik toko. |
| **Feasibility** | Tinggi | 100% logika hitung deterministik di JS (bukan halusinasi AI), jalan offline/local, integrasi WA ringan. |
| **Differentiation** | Kuat | Menggabungkan perencanaan teknis (asumsi & rumus transparan), visualisasi blueprint/isometric 0KB, nota siap cetak, dan alur WhatsApp-first khas UMKM lokal—bukan marketplace raksasa dan bukan chatbot. |

## 6. Pre-Mortem (Gagal dalam 12 Bulan)
Bayangkan 12 bulan lagi proyek ini gagal. Kemungkinan penyebab & mitigasi yang sudah dibangun:
1. **Rumus dianggap salah/tidak akurat** → Mitigasi: status koefisien ditandai `draft`, asumsi & rumus ditampilkan terbuka di panel transparansi dan Mode Tukang; validasi tukang ditetapkan sebagai langkah berikutnya.
2. **Harga simulasi dianggap nyata padahal belum dikonfirmasi toko** → Mitigasi: badge `Simulasi`, disclaimer di nota & footer, harga final dikonfirmasi via WA.
3. **Pemilik toko tidak bisa mengelola data digital** → Mitigasi: admin dibuat ringan, ada fallback Mode Demo lokal, read-only + CRUD sederhana, tanpa istilah rumit.
4. **AI dianggap gimmick / sering gagal saat demo** → Mitigasi: AI hanya mengekstrak niat bahasa alami; semua perhitungan dilakukan JavaScript; selalu ada fallback form manual jika Gemini gagal.

## 7. MVP Scope & "Not Doing"
**Termasuk MVP:**
- Kalkulator material 3 pekerjaan inti (keramik lantai, pengecatan, pasangan bata) + multi-bidang + cutout pintu/jendela.
- Visualisasi SVG 2D & isometric + interaksi denah.
- Nota fisik + Mode Awam/Tukang + salin/cetak + kirim WhatsApp.
- Katalog etalase compact + keranjang + tanya produk.
- Admin: ringkasan log, kelola produk/harga/foto/info toko + fallback Mode Demo.
- Panel transparansi alur: AI pahami niat → JS hitung → SVG visual → WA.

**Not Doing (dan alasannya):**
- ❌ **Three.js / WebGL penuh** → menambah ~180KB bundle & menurunkan LCP; SVG isometric sudah memberi konfirmasi visual tanpa beban performa.
- ❌ **Payment gateway** → masalah pelanggan bukan “tidak bisa bayar online”, melainkan “bingung hitung material”; payment menggeser fokus menjadi toko online biasa.
- ❌ **Autentikasi pelanggan kompleks** → friksi tidak perlu untuk kalkulator sekali pakai.
- ❌ **Cek stok real-time** → toko UMKM belum punya sistem inventori real-time; lebih jujur pakai status “Ready/Inden/Cek via WA”.
- ❌ **Multi-bahasa & dark mode** → tidak menyentuh masalah inti.
- ❌ **AI multi-turn chatbot** → risiko demo tinggi & berpotensi mengarang angka.

## 8. Quick Test Notes
- **Five-second test:** Hero menampilkan “Toko Harun Jaya” + pertanyaan konkret (“Dinding 3×4 butuh berapa bata?”) + preview nota nyata → pengamat langsung menangkap: *ini toko bangunan di Jatinom dengan alat hitung material.*
- **Heuristic & fallback check:** Saat offline/Supabase mati, kalkulator & nota tetap hidup (client-side); AI fallback ke form manual; admin fallback ke Mode Demo.