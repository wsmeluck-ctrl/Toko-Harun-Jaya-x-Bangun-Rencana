import { describe, it, expect } from 'vitest';
import { dimLabel, needsTinggi, validateDims } from './validation';

describe('validasi dimensi', () => {
  it('T-14: input valid menghasilkan dimensi bersih', () => {
    const keramik = validateDims('keramik_lantai', { p: '3', l: '4', t: '' });
    expect(keramik.errors).toEqual({});
    expect(keramik.dims).toEqual({ p: 3, l: 4 });
    expect('t' in (keramik.dims ?? {})).toBe(false);

    const bata = validateDims('pasangan_bata', { p: '3', l: '4', t: '2.5' });
    expect(bata.errors).toEqual({});
    expect(bata.dims).toEqual({ p: 3, l: 4, t: 2.5 });

    const koma = validateDims('keramik_lantai', { p: '3,5', l: '2', t: '' });
    expect(koma.dims).toEqual({ p: 3.5, l: 2 });
  });

  it('T-14b: kosong, negatif, nol, bukan angka, dan terlalu besar ditolak', () => {
    const kosong = validateDims('keramik_lantai', { p: '', l: '4', t: '' });
    expect(kosong.dims).toBeNull();
    expect(kosong.errors.p).toContain('wajib diisi');

    const tinggiKosong = validateDims('pengecatan', { p: '3', l: '4', t: '' });
    expect(tinggiKosong.dims).toBeNull();
    expect(tinggiKosong.errors.t).toContain('wajib diisi');

    const negatif = validateDims('keramik_lantai', { p: '-1', l: '4', t: '' });
    expect(negatif.dims).toBeNull();
    expect(negatif.errors.p).toContain('lebih dari 0');

    const nol = validateDims('keramik_lantai', { p: '0', l: '4', t: '' });
    expect(nol.errors.p).toContain('lebih dari 0');

    const huruf = validateDims('keramik_lantai', { p: 'abc', l: '4', t: '' });
    expect(huruf.errors.p).toContain('harus berupa angka');

    const besar = validateDims('keramik_lantai', { p: '201', l: '4', t: '' });
    expect(besar.errors.p).toContain('maksimal 200');
  });

  it('T-14c: label dan kebutuhan tinggi per pekerjaan', () => {
    expect(needsTinggi('keramik_lantai')).toBe(false);
    expect(needsTinggi('pengecatan')).toBe(true);
    expect(needsTinggi('pasangan_bata')).toBe(true);

    expect(dimLabel('keramik_lantai', 'p')).toBe('Panjang lantai');
    expect(dimLabel('keramik_lantai', 'l')).toBe('Lebar lantai');
    expect(dimLabel('pasangan_bata', 'p')).toBe('Panjang dinding');
    expect(dimLabel('pengecatan', 'l')).toBe('Lebar ruangan');
    expect(dimLabel('pengecatan', 't')).toBe('Tinggi dinding');
  });
});
