import { describe, it, expect } from 'vitest';
import { calculate, compareTiers } from './engine';
import { formulas } from '@/formulas/registry';
import { produk } from '@/data/produk';
import { cariProduk } from '@/data/varian';
import type { CalculationResult } from '@/types';

function material(result: CalculationResult, id: string) {
  const m = result.materials.find((x) => x.material_id === id);
  if (!m) throw new Error(`Material ${id} not found in result`);
  return m;
}

describe('calculate', () => {
  it('T-01: keramik 3×4 → 9 dus keramik, 2 sak perekat, 1 kemasan nat, total 720.000', () => {
    // Luas lantai = p × l = 12 m²; ceil(12 / 1.44 * 1.05) = ceil(8.75) = 9
    const result = calculate('keramik_lantai', { p: 3, l: 4 });

    expect(result.area).toBe(12);
    expect(result.breakdown).toMatchObject({ kind: 'lantai', luas: 12, efektif: 12 });
    expect(result.job_label).toBe('Keramik Lantai');
    expect(result.materials).toHaveLength(3);

    const keramik = material(result, 'P-05');
    expect(keramik.quantity).toBe(9);
    expect(keramik.unit).toBe('dus');
    expect(keramik.subtotal).toBe(585000); // 9 × 65.000

    const perekat = material(result, 'P-08');
    expect(perekat.quantity).toBe(2); // ceil(12 × 0.1)
    expect(perekat.subtotal).toBe(110000); // 2 × 55.000

    const nat = material(result, 'P-09');
    expect(nat.quantity).toBe(1); // ceil(12 / 20)
    expect(nat.subtotal).toBe(25000); // 1 × 25.000

    expect(result.total).toBe(720000);

    // Keramik memakai luas lantai; pintu/jendela tidak mengurangi.
    const denganBukaan = calculate('keramik_lantai', { p: 3, l: 4, pintu: 3, jendela: 2 });
    expect(denganBukaan.total).toBe(720000);
    expect(denganBukaan.area).toBe(12);
  });

  it('T-02: pengecatan 3×4, t 2,5 → dinding 4 sisi 35 m², 2 kaleng, total 270.000', () => {
    // keliling = 2 × (3 + 4) = 14 m; luas 4 sisi = 14 × 2.5 = 35 m²
    // cat: ceil(35 × 2 / 35) = ceil(2) = 2 kaleng
    const result = calculate('pengecatan', { p: 3, l: 4, t: 2.5 });

    expect(result.area).toBe(35);
    expect(result.breakdown).toMatchObject({
      kind: 'dinding',
      keliling: 14,
      luas: 35,
      efektif: 35,
    });
    expect(result.materials).toHaveLength(1);
    const cat = material(result, 'P-06');
    expect(cat.quantity).toBe(2);
    expect(cat.subtotal).toBe(270000); // 2 × 135.000
    expect(result.total).toBe(270000);
  });

  it('T-03: pasangan bata 3×4, t 2,5 → 2573 bata, 4 sak semen, 1 m³ pasir, total 2.773.700', () => {
    // luas 4 sisi = 2 × (3 + 4) × 2.5 = 35 m²
    // bata: ceil(35 × 70 × 1.05) = ceil(2572.5) = 2573
    // semen: ceil(35 × 0.1) = ceil(3.5) = 4
    // pasir: ceil(35 × 0.02 × 2) / 2 = ceil(1.4) / 2 = 1
    const result = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 });

    expect(result.area).toBe(35);
    expect(result.materials).toHaveLength(3);

    const bata = material(result, 'P-04');
    expect(bata.quantity).toBe(2573);
    expect(bata.subtotal).toBe(2315700); // 2573 × 900

    const semen = material(result, 'P-01');
    expect(semen.quantity).toBe(4);
    expect(semen.subtotal).toBe(208000); // 4 × 52.000

    const pasir = material(result, 'P-03');
    expect(pasir.quantity).toBe(1);
    expect(pasir.unit).toBe('m³');
    expect(pasir.subtotal).toBe(250000); // 1 × 250.000

    expect(result.total).toBe(2773700);
  });

  it('T-03b: cutout 2 pintu + 1 jendela → efektif 30,2 m², total bata 2.456.000', () => {
    // 35 − 2×1.8 − 1×1.2 = 30.2 m²
    // bata: ceil(30.2 × 70 × 1.05) = ceil(2219.7) = 2220 → 1.998.000
    // semen: ceil(30.2 × 0.1) = ceil(3.02) = 4 → 208.000
    // pasir: ceil(30.2 × 0.02 × 2) / 2 = ceil(1.208) / 2 = 1 → 250.000
    const result = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5, pintu: 2, jendela: 1 });

    expect(result.breakdown).toMatchObject({
      luas: 35,
      pintu: 2,
      jendela: 1,
      potongan_pintu: 3.6,
      potongan_jendela: 1.2,
      efektif: 30.2,
    });
    expect(result.area).toBe(30.2);
    expect(material(result, 'P-04').quantity).toBe(2220);
    expect(material(result, 'P-01').quantity).toBe(4);
    expect(material(result, 'P-03').quantity).toBe(1);
    expect(result.total).toBe(2456000);

    // Pengecatan memakai luas efektif yang sama: ceil(30.2 × 2 / 35) = 2 kaleng
    const cat = calculate('pengecatan', { p: 3, l: 4, t: 2.5, pintu: 2, jendela: 1 });
    expect(cat.area).toBe(30.2);
    expect(material(cat, 'P-06').quantity).toBe(2);
  });

  it('T-03c: luas efektif ≤ 0 ditolak', () => {
    // 1×1, t 2,5 → 10 m²; 6 pintu = 10,8 m² → habis
    expect(() => calculate('pasangan_bata', { p: 1, l: 1, t: 2.5, pintu: 6 })).toThrow(
      RangeError
    );
    expect(() => calculate('pengecatan', { p: 1, l: 1, t: 2.5, jendela: 9 })).toThrow(
      RangeError
    );
  });

  it('T-04: keramik 2×2 (preset kamar mandi) → 3 dus, 1 sak, 1 kemasan, total 275.000', () => {
    // 4 m²; keramik: ceil(4 / 1.44 × 1.05) = ceil(2.9167) = 3
    const result = calculate('keramik_lantai', { p: 2, l: 2 });

    expect(result.area).toBe(4);
    expect(material(result, 'P-05').quantity).toBe(3);
    expect(material(result, 'P-08').quantity).toBe(1);
    expect(material(result, 'P-09').quantity).toBe(1);
    expect(result.total).toBe(275000); // 195.000 + 55.000 + 25.000
  });

  it('T-05: tinggi default 2,5 m dipakai bila t tidak diberikan', () => {
    const withoutT = calculate('pasangan_bata', { p: 3, l: 4 });
    const withT = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 });

    expect(withoutT.area).toBe(35);
    expect(withoutT.materials.map((m) => m.quantity)).toEqual(
      withT.materials.map((m) => m.quantity)
    );
    expect(withoutT.total).toBe(withT.total);

    const catNoT = calculate('pengecatan', { p: 3, l: 4 });
    expect(material(catNoT, 'P-06').quantity).toBe(2);
  });

  it('T-06: pasir selalu dibulatkan ke 0,5 m³ ke atas', () => {
    // Luas dinding 4 sisi = 2 × (p + l) × 2,5
    // p=3, l=2 → 25 m² → 25 × 0,04 = 1,0 → ceil(1)/2 = 0,5 m³
    const kecil = calculate('pasangan_bata', { p: 3, l: 2, t: 2.5 });
    expect(kecil.area).toBe(25);
    expect(material(kecil, 'P-03').quantity).toBe(0.5);

    // p=8, l=2 → 50 m² → 50 × 0,04 = 2,0 → ceil(2)/2 = 1 m³
    const sedang = calculate('pasangan_bata', { p: 8, l: 2, t: 2.5 });
    expect(material(sedang, 'P-03').quantity).toBe(1);

    // p=10, l=5 → 75 m² → 75 × 0,04 = 3,0 → ceil(3)/2 = 1,5 m³
    const besar = calculate('pasangan_bata', { p: 10, l: 5, t: 2.5 });
    expect(material(besar, 'P-03').quantity).toBe(1.5);
  });

  it('T-07: pekerjaan kecil tetap membeli minimal 1 unit (tidak pernah 0)', () => {
    const result = calculate('keramik_lantai', { p: 1, l: 1 });
    for (const m of result.materials) {
      expect(m.quantity).toBeGreaterThanOrEqual(1);
      expect(Number.isInteger(m.quantity)).toBe(true);
    }
  });

  it('T-08: semua formula merujuk produk yang ada, dan subtotal = jumlah × harga satuan', () => {
    for (const f of formulas) {
      const product =
        produk.find((p) => p.id === f.material_id) ?? cariProduk(f.material_id);
      expect(product, `formula ${f.name} → ${f.material_id}`).toBeDefined();
    }

    for (const job of ['keramik_lantai', 'pengecatan', 'pasangan_bata'] as const) {
      const result = calculate(job, { p: 3, l: 4, t: 2.5 });
      for (const m of result.materials) {
        expect(m.subtotal).toBe(m.quantity * m.unit_price);
        expect(m.validation_status).toBe('draft');
      }
      expect(result.total).toBe(result.materials.reduce((s, m) => s + m.subtotal, 0));
    }
  });

  it('T-17: tier Hemat / Standar / Premium mengubah harga, jumlah material tetap', () => {
    const hemat = calculate('keramik_lantai', { p: 3, l: 4 }, 'hemat');
    const standar = calculate('keramik_lantai', { p: 3, l: 4 }, 'standar');
    const premium = calculate('keramik_lantai', { p: 3, l: 4 }, 'premium');

    // hemat: 9×45.000 + 2×40.000 + 1×18.000 = 503.000
    // standar: 9×65.000 + 2×55.000 + 1×25.000 = 720.000
    // premium: 9×95.000 + 2×75.000 + 1×35.000 = 1.040.000
    expect(hemat.total).toBe(503000);
    expect(standar.total).toBe(720000);
    expect(premium.total).toBe(1040000);

    expect(hemat.tier).toBe('hemat');
    expect(standar.tier).toBe('standar');
    expect(material(hemat, 'P-05').unit_price).toBe(45000);
    expect(material(standar, 'P-05').unit_price).toBe(65000);
    expect(material(premium, 'P-05').unit_price).toBe(95000);
    expect(hemat.materials.map((m) => m.quantity)).toEqual(
      standar.materials.map((m) => m.quantity)
    );
  });

  it('T-17b: compareTiers mengembalikan total ketiga tier', () => {
    const tiers = compareTiers('pasangan_bata', { p: 3, l: 4, t: 2.5 });
    expect(tiers.map((t) => t.tier)).toEqual(['hemat', 'standar', 'premium']);
    expect(tiers.map((t) => t.label)).toEqual(['Hemat', 'Standar', 'Premium']);
    // hemat: 2573×750 + 4×45.000 + 1×220.000 = 2.329.750
    expect(tiers[0].total).toBe(2329750);
    expect(tiers[1].total).toBe(2773700);
    // premium: 2573×1.200 + 4×60.000 + 1×290.000 = 3.617.600
    expect(tiers[2].total).toBe(3617600);
  });

  it('T-19: waste 0% dan 10% mengubah jumlah bata; default sama dengan 5%', () => {
    const nol = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 }, 'standar', 0);
    // 35 × 70 = 2450 bata → 2.205.000; + 208.000 + 250.000 = 2.663.000
    expect(material(nol, 'P-04').quantity).toBe(2450);
    expect(nol.total).toBe(2663000);
    expect(nol.waste).toBe(0);

    const sepuluh = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 }, 'standar', 0.1);
    // ceil(35 × 70 × 1,1) = ceil(2695) = 2695 → 2.425.500; + 208.000 + 250.000 = 2.883.500
    expect(material(sepuluh, 'P-04').quantity).toBe(2695);
    expect(sepuluh.total).toBe(2883500);

    const bawaan = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 });
    const lima = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 }, 'standar', 0.05);
    expect(bawaan.waste).toBe(0.05);
    expect(bawaan.total).toBe(lima.total);

    // waste di luar 0–10% dibatasi
    expect(calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 }, 'standar', -1).total).toBe(nol.total);
    expect(calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 }, 'standar', 0.9).total).toBe(
      sepuluh.total
    );
  });

  it('T-19b: waste hanya mempengaruhi keramik dan bata, bukan semen/pasir/nat/cat', () => {
    // keramik 4×4 = 16 m²: waste 0 → ceil(11,111) = 12 dus; waste 10% → ceil(12,222) = 13 dus
    const nol = calculate('keramik_lantai', { p: 4, l: 4 }, 'standar', 0);
    const sepuluh = calculate('keramik_lantai', { p: 4, l: 4 }, 'standar', 0.1);
    expect(material(nol, 'P-05').quantity).toBe(12);
    expect(material(sepuluh, 'P-05').quantity).toBe(13);

    const bata0 = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 }, 'standar', 0);
    const bata10 = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 }, 'standar', 0.1);
    expect(material(bata0, 'P-01').quantity).toBe(material(bata10, 'P-01').quantity);
    expect(material(bata0, 'P-03').quantity).toBe(material(bata10, 'P-03').quantity);
    const cat = calculate('pengecatan', { p: 3, l: 4, t: 2.5 }, 'standar', 0.1);
    expect(material(cat, 'P-06').quantity).toBe(2);
  });

  it('T-19c: cutout 4 sisi konsisten dengan waste; keramik mengabaikan bukaan', () => {
    const buka = { p: 3, l: 4, t: 2.5, pintu: 2, jendela: 1 };
    // luas efektif 30,2 m²
    const bata0 = calculate('pasangan_bata', buka, 'standar', 0);
    // ceil(30,2 × 70) = 2114 bata → 1.902.600; + 208.000 + 250.000 = 2.360.600
    expect(bata0.area).toBe(30.2);
    expect(material(bata0, 'P-04').quantity).toBe(2114);
    expect(bata0.total).toBe(2360600);

    const bata10 = calculate('pasangan_bata', buka, 'standar', 0.1);
    // ceil(30,2 × 70 × 1,1) = ceil(2325,4) = 2326 bata → 2.093.400; + 208.000 + 250.000 = 2.551.400
    expect(material(bata10, 'P-04').quantity).toBe(2326);
    expect(bata10.total).toBe(2551400);
    expect(material(bata10, 'P-01').quantity).toBe(4);
    expect(material(bata10, 'P-03').quantity).toBe(1);

    // keramik: pintu/jendela tidak mengurangi luas lantai
    const tanpa = calculate('keramik_lantai', { p: 3, l: 4 }, 'standar', 0.05);
    const dengan = calculate(
      'keramik_lantai',
      { p: 3, l: 4, pintu: 2, jendela: 1 },
      'standar',
      0.05
    );
    expect(dengan.area).toBe(12);
    expect(dengan.total).toBe(tanpa.total);
  });

  it('T-21: swap bata merah ↔ hebel menghitung ulang total dan semen', () => {
    const merah = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 }, 'standar', 0.05, 'merah');
    const hebel = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 }, 'standar', 0.05, 'hebel');

    // hebel: ceil(35 × 8,3 × 1,05) = ceil(305,025) = 306 buah × 9.500 = 2.907.000
    expect(material(hebel, 'P-16').quantity).toBe(306);
    expect(material(hebel, 'P-16').subtotal).toBe(2907000);
    // semen & pasir ikut dihitung: 4 sak × 52.000 = 208.000; 1 m³ × 250.000 = 250.000
    expect(material(hebel, 'P-01').quantity).toBe(4);
    expect(material(hebel, 'P-03').quantity).toBe(1);
    expect(hebel.total).toBe(3365000);
    // selisih terhadap bata merah: 3.365.000 − 2.773.700 = 591.300
    expect(hebel.total - merah.total).toBe(591300);
    expect(hebel.varian).toBe('hebel');
    expect(merah.varian).toBe('merah');
    // bata merah tidak ikut saat varian hebel
    expect(hebel.materials.find((m) => m.material_id === 'P-04')).toBeUndefined();
    // tier premium hebel: 306 × 12.000 + 4 × 60.000 + 1 × 290.000 = 4.202.000
    expect(calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 }, 'premium', 0.05, 'hebel').total).toBe(
      4202000
    );
  });

  it('T-22: multi-bidang keramik menjumlahkan luas lantai semua bidang', () => {
    // Bidang 1: 3×4 = 12 m²; Bidang 2: 1×3 = 3 m² → total 15 m²
    const areas = [
      { id: 'a1', label: 'Kamar Utama', p: 3, l: 4 },
      { id: 'a2', label: 'Koridor', p: 1, l: 3 },
    ];
    const r = calculate('keramik_lantai', { p: 3, l: 4, areas });
    expect(r.area).toBe(15);
    expect(r.jumlah_bidang).toBe(2);
    expect(r.areas.map((a) => a.luas)).toEqual([12, 3]);
    expect(r.areas.map((a) => a.label)).toEqual(['Kamar Utama', 'Koridor']);
    // keramik: ceil(15 / 1.44 × 1.05) = ceil(10,9375) = 11 dus → 715.000
    expect(material(r, 'P-05').quantity).toBe(11);
    expect(material(r, 'P-08').quantity).toBe(2); // ceil(1,5)
    expect(material(r, 'P-09').quantity).toBe(1); // ceil(0,75)
    expect(r.total).toBe(850000);
  });

  it('T-22b: multi-bidang dinding memakai 4 sisi per bidang lalu potong cutout', () => {
    // Bidang 1: 2×(3+4)×2,5 = 35 m²; Bidang 2: 2×(1+3)×2,5 = 20 m² → 55 m²
    // 1 pintu (1,8) → efektif 53,2 m²
    const areas = [
      { id: 'a1', label: 'Ruang tamu', p: 3, l: 4, t: 2.5 },
      { id: 'a2', label: 'Koridor', p: 1, l: 3, t: 2.5 },
    ];
    const r = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5, pintu: 1, areas });
    expect(r.breakdown.luas).toBe(55);
    expect(r.breakdown.efektif).toBe(53.2);
    expect(r.area).toBe(53.2);
    // bata: ceil(53,2 × 70 × 1,05) = ceil(3910,2) = 3911 → 3.519.900
    expect(material(r, 'P-04').quantity).toBe(3911);
    // semen: ceil(5,32) = 6 sak → 312.000; pasir: ceil(2,128) = 3 → 1,5 m³ → 375.000
    expect(material(r, 'P-01').quantity).toBe(6);
    expect(material(r, 'P-03').quantity).toBe(1.5);
    expect(r.total).toBe(4206900);

    // Pengecatan multi-bidang: ceil(53,2 × 2 / 35) = ceil(3,04) = 4 kaleng → 540.000
    const cat = calculate('pengecatan', { p: 3, l: 4, t: 2.5, pintu: 1, areas });
    expect(material(cat, 'P-06').quantity).toBe(4);
    expect(cat.total).toBe(540000);
  });
});
