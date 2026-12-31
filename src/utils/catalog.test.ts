import { describe, it, expect } from 'vitest';
import { calculate } from '@/calculations/engine';
import { produk } from '@/data/produk';
import { presets } from '@/data/presets';
import { store } from '@/data/store';
import { SEMUA_KATEGORI, daftarKategori, filterProduk } from './catalog';

describe('data dan katalog', () => {
  it('T-16: 151 produk unik, semua harga terkonfirmasi dan valid', () => {
    expect(produk).toHaveLength(151);
    const ids = produk.map((p) => p.id);
    expect(new Set(ids).size).toBe(151);
    for (const p of produk) {
      expect(p.id).toMatch(/^P-\d{2,3}$/);
      expect(p.price).toBeGreaterThan(0);
      expect(p.price_status).toBe('confirmed');
      expect(p.unit.length).toBeGreaterThan(0);
      expect(p.spec, `spec ${p.id}`).toBeTruthy();
    }
  });

  it('T-16b: kategori unik dan filter katalog', () => {
    const kategori = daftarKategori(produk);
    expect(kategori).toEqual([
      'Semen',
      'Agregat',
      'Bata',
      'Keramik',
      'Cat',
      'Perekat',
      'Besi',
      'Plumbing',
      'Paku',
      'Atap',
    ]);

    expect(filterProduk(produk, SEMUA_KATEGORI)).toHaveLength(151);
    const cat = filterProduk(produk, 'Cat');
    expect(cat.map((p) => p.id)).toEqual(['P-06', 'P-07', 'P-160', 'P-161', 'P-162', 'P-163', 'P-164', 'P-165', 'P-166']);
    expect(filterProduk(produk, 'Tidak Ada')).toEqual([]);
    expect(filterProduk([], SEMUA_KATEGORI)).toEqual([]);
  });

  it('T-16c: data toko dan 3 preset menghasilkan perhitungan', () => {
    expect(store.name).toBe('Toko Harun Jaya');
    expect(presets).toHaveLength(3);
    expect(presets.map((p) => p.job)).toEqual([
      'keramik_lantai',
      'pengecatan',
      'pasangan_bata',
    ]);

    for (const p of presets) {
      const dims =
        p.job === 'keramik_lantai'
          ? { p: p.p, l: p.l }
          : { p: p.p, l: p.l, t: p.t ?? 2.5 };
      const result = calculate(p.job, dims);
      expect(result.materials.length).toBeGreaterThan(0);
      expect(result.total).toBeGreaterThan(0);
    }

    // Preset kamar mandi 2×2 → 275.000; cat kamar 3×4 → 270.000; dinding 3×4 → 673.800
    expect(calculate('keramik_lantai', { p: 2, l: 2 }).total).toBe(275000);
    expect(calculate('pengecatan', { p: 3, l: 4, t: 2.5 }).total).toBe(270000);
    expect(calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 }).total).toBe(2773700);
  });
});
