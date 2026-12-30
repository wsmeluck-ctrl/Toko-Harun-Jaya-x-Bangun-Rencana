import type { JobType } from '@/types';

export type DimField = 'p' | 'l' | 't';
export type DimErrors = Partial<Record<DimField, string>>;
export type RawDims = Record<DimField, string>;

export const BATAS_MAKS_M = 200;
export const TINGGI_DEFAULT = 2.5;

export function needsTinggi(jobType: JobType): boolean {
  return jobType !== 'keramik_lantai';
}

export function dimLabel(jobType: JobType, field: DimField): string {
  if (field === 't') return 'Tinggi dinding';
  if (jobType === 'keramik_lantai') return field === 'p' ? 'Panjang lantai' : 'Lebar lantai';
  return field === 'p' ? 'Panjang dinding' : 'Lebar ruangan';
}

export type ValidationResult = {
  errors: DimErrors;
  dims: { p: number; l: number; t?: number } | null;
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

  const p = parse('p', true);
  const l = parse('l', true);
  const t = needsTinggi(jobType) ? parse('t', true) : null;

  if (Object.keys(errors).length > 0 || p === null || l === null) {
    return { errors, dims: null };
  }
  if (needsTinggi(jobType)) {
    if (t === null) return { errors, dims: null };
    return { errors, dims: { p, l, t } };
  }
  return { errors, dims: { p, l } };
}
