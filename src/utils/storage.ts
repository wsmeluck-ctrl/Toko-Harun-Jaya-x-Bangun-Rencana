import type { JobType, WizardState } from '@/types';

const KEY = 'bangunrencana:wizard:v1';
const JOBS: JobType[] = ['keramik_lantai', 'pengecatan', 'pasangan_bata'];

function isNullableNumber(v: unknown): v is number | null {
  return v === null || (typeof v === 'number' && Number.isFinite(v));
}

type SavedState = Pick<WizardState, 'step' | 'jobType' | 'dimensions' | 'mode'>;

export function loadState(): Partial<SavedState> | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
    const s = data as Record<string, unknown>;
    const out: Partial<SavedState> = {};

    if (s.step === 'pick' || s.step === 'input' || s.step === 'result') out.step = s.step;
    if (s.jobType === null || JOBS.includes(s.jobType as JobType)) {
      out.jobType = s.jobType as JobType | null;
    }
    if (s.mode === 'awam' || s.mode === 'tukang') out.mode = s.mode;
    if (s.dimensions && typeof s.dimensions === 'object') {
      const d = s.dimensions as Record<string, unknown>;
      if (isNullableNumber(d.p) && isNullableNumber(d.l) && isNullableNumber(d.t)) {
        out.dimensions = { p: d.p, l: d.l, t: d.t };
      }
    }
    return Object.keys(out).length > 0 ? out : null;
  } catch {
    return null;
  }
}

export function saveState(state: WizardState): void {
  try {
    const data: SavedState = {
      step: state.step,
      jobType: state.jobType,
      dimensions: state.dimensions,
      mode: state.mode,
    };
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // localStorage bisa diblokir (mode privat). Kalkulator tetap jalan tanpa simpan.
  }
}

export function clearState(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // abaikan
  }
}
