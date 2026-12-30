# RUMUS — BangunRencana

Semua angka dihitung oleh JavaScript (`src/calculations/engine.ts`), bukan oleh AI.
Registry rumus ada di `src/formulas/registry.ts`. Status semua rumus: **draft**.

## Variabel

- `p` = panjang (meter)
- `l` = lebar (meter)
- `t` = tinggi dinding (meter); default 2,5 m bila tidak diisi
- `ceil` = dibulatkan ke atas

Untuk **keramik lantai**, luas yang dipakai = `p × l`.
Untuk **pengecatan** dan **pasangan bata**, luas yang dipakai = `p × t` (dinding).
Nilai `l` tetap dicatat di nota sebagai lebar ruangan, tetapi tidak dipakai di rumus dinding.

## Aturan pembulatan

- Semua material: `Math.ceil` (tidak bisa beli pecahan).
- Pasir pasang: `Math.ceil(x × 2) / 2` (dibulatkan ke 0,5 m³ ke atas).

## Tabel rumus

| Pekerjaan | Material | Produk | Rumus (satuan beli) | Asumsi |
|---|---|---|---|---|
| Keramik Lantai | Keramik 40×40 cm | P-05 | `ceil(p × l ÷ 1,44 × 1,05)` → dus | 1 dus = 1,44 m²; waste 5% |
| Keramik Lantai | Semen Perekat Keramik | P-08 | `ceil(p × l × 0,1)` → sak | 0,1 sak per m²; tebal perekat 1 cm |
| Keramik Lantai | Nat Keramik | P-09 | `ceil(p × l ÷ 20)` → kemasan | 1 kemasan untuk 20 m² |
| Pengecatan | Cat Vinilex 5 kg | P-06 | `ceil(p × t × 2 ÷ 10)` → kaleng | 2 lapis; coverage 10 m²/L; 1 kaleng ≈ 3,5 L; t default 2,5 |
| Pasangan Bata | Bata Merah | P-04 | `ceil(p × t × 70 × 1,05)` → buah | 70 bata per m²; waste 5%; campuran 1:4 |
| Pasangan Bata | Semen Gresik 40 kg | P-01 | `ceil(p × t × 0,1)` → sak | 0,1 sak per m²; campuran 1:4 |
| Pasangan Bata | Pasir Pasang | P-03 | `ceil(p × t × 0,02 × 2) ÷ 2` → m³ | 0,02 m³ per m²; pembulatan 0,5 m³ |

## Contoh hitungan (sumber test case)

### Keramik 3×4 m (12 m²)

- Keramik: ceil(12 ÷ 1,44 × 1,05) = ceil(8,75) = **9 dus** → Rp 585.000
- Perekat: ceil(12 × 0,1) = ceil(1,2) = **2 sak** → Rp 110.000
- Nat: ceil(12 ÷ 20) = ceil(0,6) = **1 kemasan** → Rp 25.000
- **Total Rp 720.000**

### Pengecatan 3×4 m, t 2,5 m (luas dinding 7,5 m²)

- Cat: ceil(7,5 × 2 ÷ 10) = ceil(1,5) = **2 kaleng** → **Total Rp 270.000**

### Pasangan bata 3×4 m, t 2,5 m (luas dinding 7,5 m²)

- Bata: ceil(7,5 × 70 × 1,05) = ceil(551,25) = **552 buah** → Rp 496.800
- Semen: ceil(7,5 × 0,1) = ceil(0,75) = **1 sak** → Rp 52.000
- Pasir: ceil(7,5 × 0,02 × 2) ÷ 2 = ceil(0,3) ÷ 2 = **0,5 m³** → Rp 125.000
- **Total Rp 673.800**

### Preset kamar mandi 2×2 (4 m²)

- Keramik: ceil(4 ÷ 1,44 × 1,05) = ceil(2,917) = **3 dus** → Rp 195.000
- Perekat: **1 sak** → Rp 55.000; Nat: **1 kemasan** → Rp 25.000
- **Total Rp 275.000**

## Catatan selisih dengan draft awal brief

Draft brief menulis angka tebakan di komentar test (14 dus untuk T-01, 221 bata untuk T-03).
Angka itu tidak cocok dengan rumusnya sendiri. Sesuai kesepakatan, rumus dipakai apa adanya
dan expected value test dihitung manual dari rumus:

- Keramik 3×4: rumus menghasilkan **9 dus** (bukan 14).
- Bata 3×4, t 2,5: rumus menghasilkan **552 buah** (bukan 221).

## Harga

Semua harga di `src/data/produk.ts` berstatus `simulation` dan harus dikonfirmasi ke toko.
