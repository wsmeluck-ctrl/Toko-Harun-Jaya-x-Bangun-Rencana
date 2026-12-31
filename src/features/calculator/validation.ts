import { hitungLuas } from '@/calculations/luas';
import type { AreaInput, CalcDims, JobType } from '@/types';

export type DimField = 'p' | 'l' | 't';
export type DimErrorField = DimField | 'pintu' | 'jendela' | 'umum';
export type DimErrors = Partial<Record<DimErrorField, string>>;
export type RawDims = Record<DimField, string> & { pintu?: string; jendela?: string };

export type ValidatedDims = {
  p: number;
  l: number;
  t?: number;
  pintu?: number;
  jendela?: number;
};

export const BATAS_MAKS_M = 200;
export const BATAS_MAKS_BUKAAN = 50;
export const TINGGI_DEFAULT = 2.5;
export const MAKS_BIDANG = 4;

export function needsTinggi(jobType: JobType): boolean {
  return jobType !== 'keramik_lantai';
}

export function dimLabel(jobType: JobType, field: DimField): string {
  if (field === 't') return 'Tinggi dinding';
  if (jobType === 'keramik_lantai') return field === 'p' ? 'Panjang lantai' : 'Lebar lantai';
  return field === 'p' ? 'Panjang ruangan' : 'Lebar ruangan';
}

export type ValidationResult = {
  errors: DimErrors;
  dims: ValidatedDims | null;
};

export function validateDims(jobType: JobType, raw: RawDims): ValidationResult {
  const errors: DimErrors = {};

  const parse = (field: DimField, required: boolean): number | null => {
    const label = dimLabel(jobType, field);
    const text = raw[field].trim().replace(',', '.');
    if (text === '') {
      if (required) errors[field] = `${label} wajib diisi.`;
      return null;
    }
    const n = Number(text);
    if (!Number.isFinite(n)) {
      errors[field] = `${label} harus berupa angka.`;
      return null;
    }
    if (n <= 0) {
      errors[field] = `${label} harus lebih dari 0.`;
      return null;
    }
    if (n > BATAS_MAKS_M) {
      errors[field] = `${label} maksimal ${BATAS_MAKS_M} m.`;
      return null;
    }
    return n;
  };

  const parseBukaan = (field: 'pintu' | 'jendela'): number => {
    const label = field === 'pintu' ? 'Jumlah pintu' : 'Jumlah jendela';
    const text = (raw[field] ?? '').trim();
    if (text === '') return 0;
    const n = Number(text);
    if (!Number.isFinite(n) || !Number.isInteger(n) || n < 0) {
      errors[field] = `${label} harus bilangan bulat 0 atau lebih.`;
      return 0;
    }
    if (n > BATAS_MAKS_BUKAAN) {
      errors[field] = `${label} maksimal ${BATAS_MAKS_BUKAAN}.`;
      return 0;
    }
    return n;
  };

  const p = parse('p', true);
  const l = parse('l', true);
  const t = needsTinggi(jobType) ? parse('t', true) : null;

  if (Object.keys(errors).length > 0 || p === null || l === null) {
    return { errors, dims: null };
  }

  if (needsTinggi(jobType)) {
    if (t === null) return { errors, dims: null };
    const pintu = parseBukaan('pintu');
    const jendela = parseBukaan('jendela');
    if (Object.keys(errors).length > 0) return { errors, dims: null };

    try {
      hitungLuas(jobType, { p, l, t, pintu, jendela });
    } catch {
      errors.umum =
        'Luas pintu dan jendela melebihi luas dinding. Kurangi jumlah bukaan atau perbesar ukuran.';
      return { errors, dims: null };
    }

    return { errors, dims: { p, l, t, pintu, jendela } };
  }

  return { errors, dims: { p, l } };
}

/* ------------------------------------------------------------------ */
/* Multi-bidang (1–4 bidang)                                          */
/* ------------------------------------------------------------------ */

export type RawArea = {
  id: string;
  label: string;
  p: string;
  l: string;
  t: string;
};

export type AreaErrors = Record<string, string>;

export type ValidationAreasResult = {
  errors: AreaErrors;
  dims: (ValidatedDims & { areas: AreaInput[] }) | null;
};

function parseAngkaPositif(
  teks: string,
  label: string,
  key: string,
  errors: AreaErrors
): number | null {
  const text = teks.trim().replace(',', '.');
  if (text === '') {
    errors[key] = `${label} wajib diisi.`;
    return null;
  }
  const n = Number(text);
  if (!Number.isFinite(n)) {
    errors[key] = `${label} harus berupa angka.`;
    return null;
  }
  if (n <= 0) {
    errors[key] = `${label} harus lebih dari 0.`;
    return null;
  }
  if (n > BATAS_MAKS_M) {
    errors[key] = `${label} maksimal ${BATAS_MAKS_M} m.`;
    return null;
  }
  return n;
}

/**
 * Validasi form multi-bidang. Kunci error per bidang: `${id}-p`, `${id}-l`, `${id}-t`,
 * ditambah `pintu`, `jendela`, `umum`.
 */
export function validateAreas(
  jobType: JobType,
  areas: RawArea[],
  pintuRaw: string,
  jendelaRaw: string
): ValidationAreasResult {
  const errors: AreaErrors = {};
  const butuhTinggi = needsTinggi(jobType);
  const hasil: AreaInput[] = [];

  if (areas.length === 0) {
    errors.umum = 'Minimal satu bidang harus diisi.';
    return { errors, dims: null };
  }
  if (areas.length > MAKS_BIDANG) {
    errors.umum = `Maksimal ${MAKS_BIDANG} bidang.`;
    return { errors, dims: null };
  }

  areas.forEach((a, i) => {
    const nama = a.label.trim() || `Bidang ${i + 1}`;
    const p = parseAngkaPositif(a.p, `Panjang ${nama}`, `${a.id}-p`, errors);
    const l = parseAngkaPositif(a.l, `Lebar ${nama}`, `${a.id}-l`, errors);
    const t = butuhTinggi
      ? parseAngkaPositif(a.t, `Tinggi ${nama}`, `${a.id}-t`, errors)
      : TINGGI_DEFAULT;
    if (p !== null && l !== null && t !== null) {
      hasil.push({ id: a.id, label: nama, p, l, ...(butuhTinggi ? { t } : {}) });
    }
  });

  const parseBukaan = (field: 'pintu' | 'jendela'): number => {
    const label = field === 'pintu' ? 'Jumlah pintu' : 'Jumlah jendela';
    const text = (field === 'pintu' ? pintuRaw : jendelaRaw).trim();
    if (text === '') return 0;
    const n = Number(text);
    if (!Number.isFinite(n) || !Number.isInteger(n) || n < 0) {
      errors[field] = `${label} harus bilangan bulat 0 atau lebih.`;
      return 0;
    }
    if (n > BATAS_MAKS_BUKAAN) {
      errors[field] = `${label} maksimal ${BATAS_MAKS_BUKAAN}.`;
      return 0;
    }
    return n;
  };

  if (Object.keys(errors).length > 0) return { errors, dims: null };

  const pintu = butuhTinggi ? parseBukaan('pintu') : 0;
  const jendela = butuhTinggi ? parseBukaan('jendela') : 0;
  if (Object.keys(errors).length > 0) return { errors, dims: null };

  const dims: CalcDims = {
    p: hasil[0].p,
    l: hasil[0].l,
    ...(butuhTinggi ? { t: hasil[0].t, pintu, jendela } : {}),
    ...(hasil.length > 1 ? { areas: hasil } : {}),
  };

  try {
    hitungLuas(jobType, dims);
  } catch {
    errors.umum =
      'Luas pintu dan jendela melebihi luas dinding. Kurangi jumlah bukaan atau perbesar ukuran.';
    return { errors, dims: null };
  }

  return {
    errors,
    dims: {
      p: dims.p,
      l: dims.l,
      ...(butuhTinggi ? { t: dims.t, pintu, jendela } : {}),
      areas: hasil,
    },
  };
}
