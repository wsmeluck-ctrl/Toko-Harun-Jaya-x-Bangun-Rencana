import { describe, it, expect } from 'vitest';
import { calculate } from '@/calculations/engine';
import {
  buatTautanWA,
  formatDaftarTeks,
  formatDimensi,
  formatLuasEfektif,
  formatPesanWA,
  formatQty,
  formatRp,
  formatTanggalCetak,
  formatWA,
  nomorSeri,
} from './format';

describe('format', () => {
  it('T-09: formatRp memakai pemisah ribuan titik', () => {
    expect(formatRp(52000)).toBe('Rp 52.000');
    expect(formatRp(2773700)).toBe('Rp 2.773.700');
    expect(formatRp(720000)).toBe('Rp 720.000');
    expect(formatRp(900)).toBe('Rp 900');
  });

  it('T-10: formatQty dan formatWA merapikan angka dan nomor', () => {
    expect(formatQty(2.5)).toBe('2,5');
    expect(formatQty(0.5)).toBe('0,5');
    expect(formatQty(2573)).toBe('2.573');

    expect(formatWA('6288905892629')).toBe('6288905892629');
    expect(formatWA('0812-3456-7890')).toBe('6288905892629');
    expect(formatWA('+62 812 3456 7890')).toBe('6288905892629');
    expect(formatWA('081234567890')).toBe('6288905892629');
  });

  it('T-11: formatPesanWA berisi toko, breakdown dinding 4 sisi, material, dan total', () => {
    const result = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 });
    const pesan = formatPesanWA(result);

    expect(pesan).toContain('Toko Harun Jaya');
    expect(pesan).toContain('*Pasangan Bata*');
    expect(pesan).toContain('Dinding 4 sisi · (3+4)×2×2,5 m · Luas 35 m²');
    expect(pesan).toContain('Luas dinding efektif: 35 m²');
    expect(pesan).toContain('1. Bata Merah - 2.573 buah - Rp 2.315.700');
    expect(pesan).toContain('2. Semen Gresik 40 kg - 4 sak - Rp 208.000');
    expect(pesan).toContain('3. Pasir Pasang - 1 m³ - Rp 250.000');
    expect(pesan).toContain('Total estimasi: *Rp 2.773.700*');
    expect(pesan).toContain('estimasi');
  });

  it('T-11b: cutout pintu/jendela tampil di pesan WA dan teks', () => {
    const result = calculate('pasangan_bata', {
      p: 3,
      l: 4,
      t: 2.5,
      pintu: 2,
      jendela: 1,
    });

    expect(formatLuasEfektif(result)).toBe(
      'Luas 35 m² − 2 pintu (3,6 m²) − 1 jendela (1,2 m²) = 30,2 m²'
    );
    expect(formatPesanWA(result)).toContain(
      'Luas 35 m² − 2 pintu (3,6 m²) − 1 jendela (1,2 m²) = 30,2 m²'
    );
    expect(formatPesanWA(result)).toContain('Luas dinding efektif: 30,2 m²');
    expect(formatDaftarTeks(result)).toContain('= 30,2 m²');

    // Tanpa bukaan → tidak ada baris pengurangan.
    const polos = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 });
    expect(formatLuasEfektif(polos)).toBeNull();
  });

  it('T-12: formatDaftarTeks dan tautan WA siap pakai', () => {
    const result = calculate('keramik_lantai', { p: 3, l: 4 });

    expect(formatDimensi(result)).toBe('Lantai 3 × 4 m');

    const teks = formatDaftarTeks(result);
    expect(teks).toContain('Keramik Lantai — Lantai 3 × 4 m');
    expect(teks).toContain('1. Keramik 40×40 cm - 9 dus - Rp 585.000');
    expect(teks).toContain('Total estimasi: Rp 720.000');

    const tautan = buatTautanWA(formatPesanWA(result));
    expect(tautan.startsWith('https://wa.me/6288905892629?text=')).toBe(true);
    expect(decodeURIComponent(tautan)).toContain('Keramik 40×40 cm - 9 dus');
  });

  it('T-20: nomor seri nota deterministik dan tanggal cetak terbaca', () => {
    const bata = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 });
    const s1 = nomorSeri(bata);
    expect(s1).toMatch(/^EST-2026-\d{3}$/);
    expect(nomorSeri(calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 }))).toBe(s1);
    expect(nomorSeri(calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 }, 'premium'))).not.toBe(s1);

    const tgl = formatTanggalCetak(new Date(2026, 11, 30, 17, 45));
    expect(tgl).toContain('Des 2026');
    expect(tgl).toContain('30');
  });
});
