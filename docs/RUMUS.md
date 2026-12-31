# RUMUS — BangunRencana

Semua angka dihitung deterministik oleh JavaScript (`src/calculations/luas.ts`, `engine.ts`, `budget.ts`), **bukan oleh AI**.  
Registry rumus ada di `src/formulas/registry.ts`. Status semua rumus: **draft** (belum divalidasi tukang/pemilik toko).

## Variabel

- `p` = panjang ruangan / lantai (meter)
- `l` = lebar ruangan / lantai (meter)
- `t` = tinggi dinding (meter); default **2,5 m** bila tidak diisi
- `pintu` = jumlah pintu (default 0); 1 pintu = 0,9 × 2 m = **1,8 m²**
- `jendela` = jumlah jendela (default 0); 1 jendela = 1 × 1,2 m = **1,2 m²**
- `waste` = faktor pemborosan (default **5%** / 0,05), slider 0–10%; hanya memengaruhi **keramik** dan **bata/hebel**
- `ceil` = dibulatkan ke atas (`Math.ceil`)
- `areas` = array 1–4 bidang (multi-bidang, v7). Jika hanya 1 bidang, sama dengan `{ p, l, t }` tunggal.

## Luas acuan (`src/calculations/luas.ts`)

### Multi-bidang (v7)
- **Keramik lantai:** `luas = Σ (p_i × l_i)` untuk semua bidang `i` (pintu/jendela diabaikan).
- **Pengecatan & pasangan bata:**
  - Tiap bidang: `keliling_i = 2 × (p_i + l_i)`
  - `luas_i = keliling_i × t_i`
  - `luas 4 sisi total = Σ luas_i`
  - `luas efektif = luas 4 sisi total − (pintu × 1,8) − (jendela × 1,2)`
  - Luas efektif harus > 0; bila ≤ 0 perhitungan ditolak (`RangeError` / error validasi form).
- Untuk 1 bidang (`p, l, t` tunggal), rumus identik dengan sebelumnya: `2×(p+l)×t − cutout`.

## Aturan pembulatan

- Semua material: `Math.ceil` (tidak bisa beli pecahan).
- Pasir pasang: `Math.ceil(x × 2) / 2` (dibulatkan ke 0,5 m³ ke atas).
- Hebel: `Math.ceil(luas × 8,33 × (1 + waste))` buah (koefisien ± 8,33 buah/m²; lihat catatan di bawah).

## Waste (v6)

- Default 5% (0,05), dapat diatur 0–10% via parameter `waste`; nilai di luar 0–10% dibatasi.
- Hanya **keramik** (`× (1 + waste)`) dan **bata / hebel** (`× (1 + waste)`) yang terpengaruh.
- Semen, pasir, nat, perekat, dan cat **tidak** dikalikan waste.
- Angka di tabel bawah memakai waste default 5%.

## Tabel rumus utama

`luas` = luas acuan (luas lantai untuk keramik; luas dinding efektif 4 sisi untuk cat dan bata).

| Pekerjaan | Material | Produk | Rumus (satuan beli) | Asumsi |
|---|---|---|---|---|
| Keramik Lantai | Keramik 40×40 cm | P-05 | `ceil(luas ÷ 1,44 × 1,05)` → dus | luas = Σ(p×l); 1 dus = 1,44 m² (6 keping); waste 5% |
| Keramik Lantai | Semen Perekat Keramik | P-08 | `ceil(luas × 0,1)` → sak | 0,1 sak per m²; tebal perekat 1 cm |
| Keramik Lantai | Nat Keramik | P-09 | `ceil(luas ÷ 20)` → kemasan | 1 kemasan untuk 20 m² |
| Pengecatan | Cat Vinilex 5 kg | P-06 | `ceil(luas × 2 ÷ 35)` → kaleng | luas = dinding efektif; 2 lapis; coverage 10 m²/L; 1 kaleng ≈ 3,5 L → 35 m² per 2 lapis |
| Pasangan Bata | Bata Merah | P-04 | `ceil(luas × 70 × 1,05)` → buah | luas = dinding efektif; 70 bata/m²; waste 5%; campuran 1:4 |
| Pasangan Bata (varian) | Hebel 7,5 cm | P-16 | `ceil(luas × 8,33 × 1,05)` → buah | luas = dinding efektif; ± 8,33 buah/m²; waste 5%; P-16 produk tambahan di luar 15 katalog inti |
| Pasangan Bata | Semen Gresik 40 kg | P-01 | `ceil(luas × 0,1)` → sak | 0,1 sak per m²; campuran 1:4 |
| Pasangan Bata | Pasir Pasang | P-03 | `ceil(luas × 0,02 × 2) ÷ 2` → m³ | 0,02 m³ per m²; pembulatan 0,5 m³ |

> **Catatan Hebel (P-16):** dipakai saat pengguna mengganti material bata merah → hebel pada varian pasangan bata. Produk P-16 (Rp 9.500/buah, status simulasi) berada di luar 15 produk katalog utama agar daftar katalog tidak berubah. Bata merah (P-04) tidak ikut dihitung saat hebel dipilih.

## Tier harga (Comparison Mode)

Harga satuan simulasi per tier (`src/data/hargaTier.ts`). Jumlah material tidak berubah; hanya harga satuan.

| Produk | Hemat | Standar | Premium |
|---|---|---|---|
| P-05 Keramik 40×40 | 45.000 | 65.000 | 95.000 |
| P-08 Perekat | 40.000 | 55.000 | 75.000 |
| P-09 Nat | 18.000 | 25.000 | 35.000 |
| P-06 Cat 5 kg | 90.000 | 135.000 | 180.000 |
| P-04 Bata Merah | 750 | 900 | 1.200 |
| P-16 Hebel 7,5 cm | 8.000 | 9.500 | 12.000 |
| P-01 Semen 40 kg | 45.000 | 52.000 | 60.000 |
| P-03 Pasir Pasang | 220.000 | 250.000 | 290.000 |

Tier default: `standar`. Harga tier Standar sama dengan harga simulasi dasar.

## Mode Budget-First (v7)

- Tidak menambah rumus material baru. Sistem memanggil `calculate()` deterministik untuk kombinasi preset pekerjaan × tier (`hemat`/`standar`/`premium`).
- Paket ditampilkan bila `total_estimate ≤ budget_max`, diurutkan dari total terbesar (paling mendekati budget).
- Prioritas pekerjaan dapat membatasi preset yang dievaluasi; jika tidak ada yang muat, tampilkan pesan kosong.

## Contoh hitungan (sumber test case)

### Keramik 3×4 m (luas lantai 12 m²)
- Keramik: `ceil(12 ÷ 1,44 × 1,05)` = `ceil(8,75)` = **9 dus** → Rp 585.000
- Perekat: `ceil(12 × 0,1)` = **2 sak** → Rp 110.000
- Nat: `ceil(12 ÷ 20)` = **1 kemasan** → Rp 25.000
- **Total Standar Rp 720.000** (Hemat Rp 503.000 · Premium Rp 1.040.000)

### Pengecatan 3×4 m, t 2,5 m (dinding 4 sisi 35 m²)
- Keliling = `2 × (3 + 4)` = 14 m → luas = `14 × 2,5` = **35 m²**
- Cat: `ceil(35 × 2 ÷ 35)` = **2 kaleng** → **Total Rp 270.000**

### Pasangan bata 3×4 m, t 2,5 m (dinding 4 sisi 35 m²)
- Bata: `ceil(35 × 70 × 1,05)` = `ceil(2.572,5)` = **2.573 buah** → Rp 2.315.700
- Semen: `ceil(35 × 0,1)` = **4 sak** → Rp 208.000
- Pasir: `ceil(35 × 0,02 × 2) ÷ 2` = `ceil(1,4) ÷ 2` = **1 m³** → Rp 250.000
- **Total Standar Rp 2.773.700** (Hemat Rp 2.329.750 · Premium Rp 3.617.600)

### Pasangan bata 3×4 m, t 2,5 m, 2 pintu + 1 jendela
- Luas efektif = `35 − (2 × 1,8) − (1 × 1,2)` = **30,2 m²**
- Bata: `ceil(30,2 × 70 × 1,05)` = `ceil(2.219,7)` = **2.220 buah** → Rp 1.998.000
- Semen: `ceil(30,2 × 0,1)` = **4 sak** → Rp 208.000
- Pasir: `ceil(30,2 × 0,02 × 2) ÷ 2` = **1 m³** → Rp 250.000
- **Total Standar Rp 2.456.000** (Hemat Rp 2.065.000 · Premium Rp 3.194.000)

### Pasangan bata 3×4 m, t 2,5 m — varian Hebel
- Hebel: `ceil(35 × 8,33 × 1,05)` = **306 buah** → Rp 2.907.000
- Semen 4 sak Rp 208.000 + Pasir 1 m³ Rp 250.000
- **Total Rp 3.365.000** (selisih +Rp 591.300 dibanding bata merah)

### Multi-bidang keramik 3×4 + 1×3 (luas 15 m²)
- Keramik: 11 dus, perekat 2 sak, nat 1 kemasan → **Total Rp 850.000**

### Preset kamar mandi 2×2 (4 m²)
- Keramik: `ceil(4 ÷ 1,44 × 1,05)` = `ceil(2,917)` = **3 dus** → Rp 195.000
- Perekat: **1 sak** → Rp 55.000; Nat: **1 kemasan** → Rp 25.000
- **Total Rp 275.000**

## Catatan revisi

- **v5.0:** Rumus dinding berubah dari `p × t` (1 sisi) menjadi 4 sisi `2 × (p + l) × t` dikurangi bukaan. Angka lama (bata 552 buah / Rp 673.800) tidak berlaku lagi. Rumus cat berubah ke `ceil(luas × 2 ÷ 35)`.
- **v6.0:** Tambah waste slider 0–10% (default 5%) khusus keramik & bata; swap bata merah ↔ hebel (P-16).
- **v7.0:** Tambah multi-bidang (1–4 bidang), mode budget-first (kombinasi preset × tier deterministik).
- **v8–v9:** Backend Supabase/Vercel dan Admin CRUD produk/foto tidak mengubah rumus inti. Produk tambahan dari admin dapat dikelola untuk katalog, sedangkan bahan hitung utama tetap mengikuti registry rumus di atas sampai validasi tukang selesai.
- Semua rumus, koefisien, dan langkah hitung ditampilkan di modal **"Lihat asumsi"** dan **Mode Tukang**. Status tetap `draft — belum divalidasi tukang`.

## Harga

Semua harga di `src/data/produk.ts`, `src/data/hargaTier.ts`, dan produk tambahan P-16 berstatus `simulation` dan wajib dikonfirmasi ke Toko Harun Jaya.