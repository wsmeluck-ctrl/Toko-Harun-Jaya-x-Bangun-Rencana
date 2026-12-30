import { describe, it, expect } from 'vitest';
import { calculate } from './engine';
import { formulas } from '@/formulas/registry';
import { produk } from '@/data/produk';
import type { CalculationResult } from '@/types';

function material(result: CalculationResult, id: string) {
  const m = result.materials.find((x) => x.material_id === id);
  if (!m) throw new Error(`Material ${id} not found in result`);
  return m;
}

describe('calculate', () => {
  it('T-01: keramik 3×4 → 9 dus keramik, 2 sak perekat, 1 kemasan nat, total 720.000', () => {
    // ceil(12 / 1.44 * 1.05) = ceil(8.75) = 9
    const result = calculate('keramik_lantai', { p: 3, l: 4 });

    expect(result.area).toBe(12);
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
  });

  it('T-02: pengecatan 3×4, t 2,5 → 2 kaleng, total 270.000', () => {
    // ceil(3 × 2.5 × 2 / 10) = ceil(1.5) = 2
    const result = calculate('pengecatan', { p: 3, l: 4, t: 2.5 });

    expect(result.materials).toHaveLength(1);
    const cat = material(result, 'P-06');
    expect(cat.quantity).toBe(2);
    expect(cat.subtotal).toBe(270000); // 2 × 135.000
    expect(result.total).toBe(270000);
  });

  it('T-03: pasangan bata 3×4, t 2,5 → 552 bata, 1 sak semen, 0,5 m³ pasir, total 673.800', () => {
    // 3 × 2.5 = 7.5 m²
    // bata: ceil(7.5 × 70 × 1.05) = ceil(551.25) = 552
    // semen: ceil(7.5 × 0.1) = ceil(0.75) = 1
    // pasir: ceil(7.5 × 0.02 × 2) / 2 = ceil(0.3) / 2 = 0.5
    const result = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 });

    expect(result.materials).toHaveLength(3);

    const bata = material(result, 'P-04');
    expect(bata.quantity).toBe(552);
    expect(bata.subtotal).toBe(496800); // 552 × 900

    const semen = material(result, 'P-01');
    expect(semen.quantity).toBe(1);
    expect(semen.subtotal).toBe(52000);

    const pasir = material(result, 'P-03');
    expect(pasir.quantity).toBe(0.5);
    expect(pasir.unit).toBe('m³');
    expect(pasir.subtotal).toBe(125000); // 0.5 × 250.000

    expect(result.total).toBe(673800);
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

    expect(withoutT.materials.map((m) => m.quantity)).toEqual(
      withT.materials.map((m) => m.quantity)
    );
    expect(withoutT.total).toBe(withT.total);

    const catNoT = calculate('pengecatan', { p: 3, l: 4 });
    expect(material(catNoT, 'P-06').quantity).toBe(2);
  });

  it('T-06: pasir selalu dibulatkan ke 0,5 m³ ke atas', () => {
    // Rumus pasangan bata memakai luas dinding p × t (l diabaikan).
    // p × t = 10 × 2.5 = 25 m² → 25 × 0.02 × 2 = 1.0 → ceil(1)/2 = 0.5 m³
    const small = calculate('pasangan_bata', { p: 10, l: 1, t: 2.5 });
    expect(material(small, 'P-03').quantity).toBe(0.5);

    // p × t = 30 × 2.5 = 75 m² → 75 × 0.02 × 2 = 3.0 → ceil(3)/2 = 1.5 m³
    const big = calculate('pasangan_bata', { p: 30, l: 1, t: 2.5 });
    expect(material(big, 'P-03').quantity).toBe(1.5);

    // p × t = 13 × 2.5 = 32.5 m² → 32.5 × 0.04 = 1.3 → ceil(1.3)/2 = 1 m³
    const whole = calculate('pasangan_bata', { p: 13, l: 1, t: 2.5 });
    expect(material(whole, 'P-03').quantity).toBe(1);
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
      const product = produk.find((p) => p.id === f.material_id);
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
});
