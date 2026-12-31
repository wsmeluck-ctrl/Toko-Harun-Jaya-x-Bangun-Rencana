import { describe, it, expect } from 'vitest';
import { ZONA_KIRIM, labelOngkir, ongkirUntuk } from './ongkir';

describe('zona kirim', () => {
  it('T-27: estimasi ongkir per zona', () => {
    expect(ZONA_KIRIM.map((z) => z.label)).toEqual([
      'Dalam Jatinom',
      'Klaten Kota',
      'Luar Klaten',
    ]);
    expect(ongkirUntuk('dalam_jatinom')).toBe(10000);
    expect(ongkirUntuk('klaten_kota')).toBe(25000);
    expect(ongkirUntuk('luar_klaten')).toBe(50000);
    expect(labelOngkir('klaten_kota')).toBe(
      'Ongkir estimasi: Rp 25.000 (konfirmasi via WA)'
    );
  });
});
