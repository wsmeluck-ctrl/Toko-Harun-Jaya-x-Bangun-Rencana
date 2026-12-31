import { describe, it, expect } from 'vitest';
import { dimLabel, needsTinggi, validateAreas, validateDims } from './validation';

describe('validasi dimensi', () => {
  it('T-14: input valid menghasilkan dimensi bersih', () => {
    const keramik = validateDims('keramik_lantai', { p: '3', l: '4', t: '' });
    expect(keramik.errors).toEqual({});
    expect(keramik.dims).toEqual({ p: 3, l: 4 });
    expect('t' in (keramik.dims ?? {})).toBe(false);

    const bata = validateDims('pasangan_bata', { p: '3', l: '4', t: '2.5' });
    expect(bata.errors).toEqual({});
    expect(bata.dims).toEqual({ p: 3, l: 4, t: 2.5, pintu: 0, jendela: 0 });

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
    expect(dimLabel('pasangan_bata', 'p')).toBe('Panjang ruangan');
    expect(dimLabel('pengecatan', 'l')).toBe('Lebar ruangan');
    expect(dimLabel('pengecatan', 't')).toBe('Tinggi dinding');
  });

  it('T-14d: pintu/jendela divalidasi dan luas efektif harus lebih dari 0', () => {
    const valid = validateDims('pasangan_bata', {
      p: '3',
      l: '4',
      t: '2.5',
      pintu: '2',
      jendela: '1',
    });
    expect(valid.errors).toEqual({});
    expect(valid.dims).toEqual({ p: 3, l: 4, t: 2.5, pintu: 2, jendela: 1 });

    const kosong = validateDims('pengecatan', { p: '3', l: '4', t: '2.5', pintu: '', jendela: '' });
    expect(kosong.errors).toEqual({});
    expect(kosong.dims).toEqual({ p: 3, l: 4, t: 2.5, pintu: 0, jendela: 0 });

    const pecahan = validateDims('pasangan_bata', {
      p: '3',
      l: '4',
      t: '2.5',
      pintu: '1.5',
    });
    expect(pecahan.dims).toBeNull();
    expect(pecahan.errors.pintu).toContain('bilangan bulat');

    const negatif = validateDims('pasangan_bata', {
      p: '3',
      l: '4',
      t: '2.5',
      jendela: '-1',
    });
    expect(negatif.dims).toBeNull();
    expect(negatif.errors.jendela).toContain('bilangan bulat');

    // 1×1, t 2,5 → 10 m²; 6 pintu = 10,8 m² → luas efektif ≤ 0
    const habis = validateDims('pasangan_bata', {
      p: '1',
      l: '1',
      t: '2.5',
      pintu: '6',
    });
    expect(habis.dims).toBeNull();
    expect(habis.errors.umum).toContain('melebihi luas dinding');
  });

  it('T-23: validasi multi-bidang menerima 1–4 bidang dan menolak bidang kosong', () => {
    const dua = validateAreas(
      'keramik_lantai',
      [
        { id: 'a1', label: 'Kamar Utama', p: '3', l: '4', t: '' },
        { id: 'a2', label: 'Koridor', p: '1', l: '3', t: '' },
      ],
      '',
      ''
    );
    expect(dua.errors).toEqual({});
    expect(dua.dims?.areas).toHaveLength(2);
    expect(dua.dims?.areas?.[1]).toEqual({ id: 'a2', label: 'Koridor', p: 1, l: 3 });
    expect(dua.dims?.p).toBe(3);
    expect(dua.dims?.l).toBe(4);

    const kosong = validateAreas(
      'keramik_lantai',
      [
        { id: 'a1', label: 'Kamar', p: '3', l: '4', t: '' },
        { id: 'a2', label: 'Koridor', p: '', l: '3', t: '' },
      ],
      '',
      ''
    );
    expect(kosong.dims).toBeNull();
    expect(kosong.errors['a2-p']).toContain('wajib diisi');

    const dinding = validateAreas(
      'pasangan_bata',
      [
        { id: 'a1', label: 'Ruang', p: '3', l: '4', t: '2.5' },
        { id: 'a2', label: 'Koridor', p: '1', l: '3', t: '2.5' },
      ],
      '1',
      ''
    );
    expect(dinding.errors).toEqual({});
    expect(dinding.dims?.areas?.[0].t).toBe(2.5);
    expect(dinding.dims?.pintu).toBe(1);

    const lima = validateAreas(
      'keramik_lantai',
      Array.from({ length: 5 }, (_, i) => ({ id: `b${i}`, label: `B${i}`, p: '2', l: '2', t: '' })),
      '',
      ''
    );
    expect(lima.dims).toBeNull();
    expect(lima.errors.umum).toContain('Maksimal 4 bidang');
  });
});
