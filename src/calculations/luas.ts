import type { AreaCalc, AreaBreakdown, CalcDims, JobType } from '@/types';

/** Asumsi bukaan (draft): 1 pintu = 0,9 × 2 m; 1 jendela = 1 × 1,2 m. */
export const POTONGAN_PINTU = 1.8;
export const POTONGAN_JENDELA = 1.2;
export const TINGGI_DINDING_DEFAULT = 2.5;

function bulat2(n: number): number {
  return Math.round(n * 100) / 100;
}

function jumlahBukaan(n: number | undefined): number {
  if (n === undefined || !Number.isFinite(n) || n < 0) return 0;
  return Math.floor(n);
}

/** Normalisasi bidang: pakai `areas` bila ada, kalau tidak satu bidang dari p/l/t. */
export function daftarBidang(jobType: JobType, dims: CalcDims): AreaCalc[] {
  const sumber =
    dims.areas && dims.areas.length > 0
      ? dims.areas
      : [{ p: dims.p, l: dims.l, t: dims.t }];

  return sumber.map((a, i) => {
    const t = a.t ?? dims.t ?? TINGGI_DINDING_DEFAULT;
    const luas =
      jobType === 'keramik_lantai' ? bulat2(a.p * a.l) : bulat2(2 * (a.p + a.l) * t);
    return {
      id: a.id ?? `bidang-${i + 1}`,
      label: a.label?.trim() || `Bidang ${i + 1}`,
      p: a.p,
      l: a.l,
      t,
      luas,
      keliling: bulat2(2 * (a.p + a.l)),
    };
  });
}

/**
 * Luas acuan rumus.
 * - keramik_lantai: luas lantai = Σ (p × l) seluruh bidang.
 * - pengecatan & pasangan_bata: luas dinding 4 sisi = Σ 2 × (p + l) × t seluruh bidang,
 *   dikurangi pintu (1,8 m²) dan jendela (1,2 m²).
 * Melempar RangeError bila luas efektif ≤ 0.
 */
export function hitungLuas(jobType: JobType, dims: CalcDims): AreaBreakdown {
  const areas = daftarBidang(jobType, dims);

  if (jobType === 'keramik_lantai') {
    const luas = bulat2(areas.reduce((s, a) => s + a.luas, 0));
    return {
      kind: 'lantai',
      luas,
      keliling: bulat2(areas.reduce((s, a) => s + a.keliling, 0)),
      pintu: 0,
      jendela: 0,
      potongan_pintu: 0,
      potongan_jendela: 0,
      efektif: luas,
      areas,
    };
  }

  const keliling = bulat2(areas.reduce((s, a) => s + a.keliling, 0));
  const luas = bulat2(areas.reduce((s, a) => s + a.luas, 0));
  const pintu = jumlahBukaan(dims.pintu);
  const jendela = jumlahBukaan(dims.jendela);
  const potongan_pintu = bulat2(pintu * POTONGAN_PINTU);
  const potongan_jendela = bulat2(jendela * POTONGAN_JENDELA);
  const efektif = bulat2(luas - potongan_pintu - potongan_jendela);

  if (efektif <= 0) {
    throw new RangeError('Luas dinding efektif harus lebih dari 0.');
  }

  return {
    kind: 'dinding',
    luas,
    keliling,
    pintu,
    jendela,
    potongan_pintu,
    potongan_jendela,
    efektif,
    areas,
  };
}
