import { describe, it, expect } from 'vitest';
import { calculate } from '@/calculations/engine';
import {
  buatTautanWA,
  formatDaftarTeks,
  formatDimensi,
  formatPesanWA,
  formatQty,
  formatRp,
  formatWA,
} from './format';

describe('format', () => {
  it('T-09: formatRp memakai pemisah ribuan titik', () => {
    expect(formatRp(52000)).toBe('Rp 52.000');
    expect(formatRp(673800)).toBe('Rp 673.800');
    expect(formatRp(720000)).toBe('Rp 720.000');
    expect(formatRp(900)).toBe('Rp 900');
  });

  it('T-10: formatQty dan formatWA merapikan angka dan nomor', () => {
    expect(formatQty(2.5)).toBe('2,5');
    expect(formatQty(0.5)).toBe('0,5');
    expect(formatQty(552)).toBe('552');

    expect(formatWA('6281234567890')).toBe('6281234567890');
    expect(formatWA('0812-3456-7890')).toBe('6281234567890');
    expect(formatWA('+62 812 3456 7890')).toBe('6281234567890');
    expect(formatWA('081234567890')).toBe('6281234567890');
  });

  it('T-11: formatPesanWA berisi toko, material, dan total', () => {
    const result = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 });
    const pesan = formatPesanWA(result);

    expect(pesan).toContain('Toko Harun Jaya');
    expect(pesan).toContain('*Pasangan Bata*');
    expect(pesan).toContain('Dinding 3 × 2,5 m · ruangan 3 × 4 m');
    expect(pesan).toContain('Luas dinding: 7,5 m²');
    expect(pesan).toContain('1. Bata Merah - 552 buah - Rp 496.800');
    expect(pesan).toContain('2. Semen Gresik 40 kg - 1 sak - Rp 52.000');
    expect(pesan).toContain('3. Pasir Pasang - 0,5 m³ - Rp 125.000');
    expect(pesan).toContain('Total estimasi: *Rp 673.800*');
    expect(pesan).toContain('estimasi');
  });

  it('T-12: formatDaftarTeks dan tautan WA siap pakai', () => {
    const result = calculate('keramik_lantai', { p: 3, l: 4 });

    expect(formatDimensi(result)).toBe('Lantai 3 × 4 m');

    const teks = formatDaftarTeks(result);
    expect(teks).toContain('Keramik Lantai — Lantai 3 × 4 m');
    expect(teks).toContain('1. Keramik 40×40 cm - 9 dus - Rp 585.000');
    expect(teks).toContain('Total estimasi: Rp 720.000');

    const tautan = buatTautanWA(formatPesanWA(result));
    expect(tautan.startsWith('https://wa.me/6281234567890?text=')).toBe(true);
    expect(decodeURIComponent(tautan)).toContain('Keramik 40×40 cm - 9 dus');
  });
});
