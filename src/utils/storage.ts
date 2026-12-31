import type { JobType, Tier, WizardArea, WizardDims, WizardState } from '@/types';

const KEY = 'bangunrencana:wizard:v1';
const JOBS: JobType[] = ['keramik_lantai', 'pengecatan', 'pasangan_bata'];
const TIERS: Tier[] = ['hemat', 'standar', 'premium'];

function isNullableNumber(v: unknown): v is number | null {
  return v === null || (typeof v === 'number' && Number.isFinite(v));
}

type SavedState = Pick<WizardState, 'step' | 'jobType' | 'dimensions' | 'tier' | 'mode'>;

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
    if (TIERS.includes(s.tier as Tier)) out.tier = s.tier as Tier;
    if (s.dimensions && typeof s.dimensions === 'object') {
      const d = s.dimensions as Record<string, unknown>;
      if (isNullableNumber(d.p) && isNullableNumber(d.l) && isNullableNumber(d.t)) {
        const dims: WizardDims = {
          p: d.p,
          l: d.l,
          t: d.t,
          pintu: isNullableNumber(d.pintu) ? d.pintu : null,
          jendela: isNullableNumber(d.jendela) ? d.jendela : null,
        };
        if (Array.isArray(d.areas)) {
          const areas: WizardArea[] = [];
          for (const item of d.areas) {
            if (!item || typeof item !== 'object') continue;
            const a = item as Record<string, unknown>;
            if (
              typeof a.id === 'string' &&
              typeof a.label === 'string' &&
              isNullableNumber(a.p) &&
              isNullableNumber(a.l) &&
              isNullableNumber(a.t)
            ) {
              areas.push({ id: a.id, label: a.label, p: a.p, l: a.l, t: a.t });
            }
          }
          if (areas.length > 0) out.dimensions = { ...dims, areas };
          else out.dimensions = dims;
        } else {
          out.dimensions = dims;
        }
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
      tier: state.tier,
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
