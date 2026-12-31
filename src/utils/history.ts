import type { CalcDims, HistoryEntry, JobType, Tier } from '@/types';

export const HISTORY_KEY = 'bangunrencana_history';
export const HISTORY_MAX = 5;

const JOBS: JobType[] = ['keramik_lantai', 'pengecatan', 'pasangan_bata'];
const TIERS: Tier[] = ['hemat', 'standar', 'premium'];

function isAngkaPositif(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v > 0;
}

export function historyId(jobType: JobType, dims: CalcDims, tier: Tier): string {
  return [
    jobType,
    dims.p,
    dims.l,
    dims.t ?? '',
    dims.pintu ?? 0,
    dims.jendela ?? 0,
    tier,
  ].join('|');
}

export function buatEntri(
  jobType: JobType,
  dims: CalcDims,
  tier: Tier,
  total: number
): HistoryEntry {
  return {
    id: historyId(jobType, dims, tier),
    jobType,
    dims: {
      p: dims.p,
      l: dims.l,
      ...(dims.t !== undefined ? { t: dims.t } : {}),
      ...(dims.pintu ? { pintu: dims.pintu } : {}),
      ...(dims.jendela ? { jendela: dims.jendela } : {}),
    },
    tier,
    total,
    createdAt: Date.now(),
  };
}

function bersihkanEntri(data: unknown): HistoryEntry | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  if (typeof d.id !== 'string') return null;
  if (!JOBS.includes(d.jobType as JobType)) return null;
  if (!TIERS.includes(d.tier as Tier)) return null;
  if (typeof d.total !== 'number' || !Number.isFinite(d.total)) return null;
  const dim = d.dims as Record<string, unknown> | undefined;
  if (!dim || typeof dim !== 'object') return null;
  if (!isAngkaPositif(dim.p) || !isAngkaPositif(dim.l)) return null;
  const dims: CalcDims = { p: dim.p, l: dim.l };
  if (isAngkaPositif(dim.t)) dims.t = dim.t;
  if (isAngkaPositif(dim.pintu)) dims.pintu = dim.pintu;
  if (isAngkaPositif(dim.jendela)) dims.jendela = dim.jendela;
  return {
    id: d.id,
    jobType: d.jobType as JobType,
    dims,
    tier: d.tier as Tier,
    total: d.total,
    createdAt: typeof d.createdAt === 'number' && Number.isFinite(d.createdAt) ? d.createdAt : 0,
  };
}

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data
      .map(bersihkanEntri)
      .filter((e): e is HistoryEntry => e !== null)
      .slice(0, HISTORY_MAX);
  } catch {
    return [];
  }
}

/** Tambah entri ke depan, buang duplikat, potong maksimal 5. */
export function addHistory(entry: HistoryEntry): HistoryEntry[] {
  const lama = loadHistory().filter((e) => e.id !== entry.id);
  const baru = [entry, ...lama].slice(0, HISTORY_MAX);
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(baru));
  } catch {
    // localStorage bisa diblokir; riwayat tetap tampil di memori pemanggil.
  }
  return baru;
}

export function clearHistory(): void {
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    // abaikan
  }
}
