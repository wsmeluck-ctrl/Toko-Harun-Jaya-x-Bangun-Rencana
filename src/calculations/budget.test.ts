import { describe, it, expect } from 'vitest';
import {
  batasBudget,
  formatInputBudget,
  parseInputBudget,
  rekomendasiBudget,
} from './budget';

describe('mode budget', () => {
  it('T-24: budget 300.000 semua prioritas → 4 paket, urut total terbesar', () => {
    const hasil = rekomendasiBudget(300000, 'semua');
    expect(hasil.map((h) => `${h.preset.label} ${h.tier}`)).toEqual([
      'Kamar Mandi 2×2 standar',
      'Cat Kamar 3×4 standar',
      'Kamar Mandi 2×2 hemat',
      'Cat Kamar 3×4 hemat',
    ]);
    // kamar mandi standar 275.000; cat standar 270.000; kamar mandi hemat 193.000; cat hemat 180.000
    expect(hasil[0].result.total).toBe(275000);
    expect(hasil[0].sisa).toBe(25000);
    expect(hasil[0].budget_max).toBe(300000);
    expect(hasil[1].result.total).toBe(270000);
    expect(hasil[2].result.total).toBe(193000);
    expect(hasil[3].result.total).toBe(180000);
  });

  it('T-24b: prioritas membatasi preset; budget pas di batas ikut masuk', () => {
    const keramik = rekomendasiBudget(275000, 'keramik_lantai');
    expect(keramik.map((h) => h.tier)).toEqual(['standar', 'hemat']);
    expect(rekomendasiBudget(274999, 'keramik_lantai').map((h) => h.tier)).toEqual(['hemat']);
    expect(rekomendasiBudget(193000, 'keramik_lantai').map((h) => h.tier)).toEqual(['hemat']);
    expect(rekomendasiBudget(395000, 'keramik_lantai').map((h) => h.tier)).toEqual([
      'premium',
      'standar',
      'hemat',
    ]);
  });

  it('T-24c: budget kecil/kosong → tidak ada rekomendasi', () => {
    expect(rekomendasiBudget(0)).toEqual([]);
    expect(rekomendasiBudget(-5000)).toEqual([]);
    expect(rekomendasiBudget(100000)).toEqual([]);
    expect(rekomendasiBudget(2329750, 'pasangan_bata').map((h) => h.tier)).toEqual(['hemat']);
    expect(rekomendasiBudget(3617600, 'pasangan_bata').map((h) => h.tier)).toEqual([
      'premium',
      'standar',
      'hemat',
    ]);
  });

  it('T-24d: format dan parse input budget', () => {
    expect(formatInputBudget('500000')).toBe('500.000');
    expect(formatInputBudget('')).toBe('');
    expect(formatInputBudget('abc')).toBe('');
    expect(parseInputBudget('Rp 275.000')).toBe(275000);
    expect(parseInputBudget('')).toBe(0);
    expect(batasBudget(1234.9)).toBe(1234);
    expect(batasBudget(Number.NaN)).toBe(0);
  });
});
