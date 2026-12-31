import type { CalcDims, JobType, Tier } from '@/types';
import { needsTinggi } from '@/features/calculator/validation';

const slugMap: Record<JobType, string> = {
  keramik_lantai: 'keramik',
  pengecatan: 'cat',
  pasangan_bata: 'bata',
};

const TIERS: Tier[] = ['hemat', 'standar', 'premium'];
const BATAS_MAKS_BUKAAN = 50;

export type PermalinkData = {
  jobType: JobType;
  dims: CalcDims;
  tier: Tier;
};

export function jobToSlug(job: JobType): string {
  return slugMap[job];
}

export function slugToJob(slug: string | null): JobType | null {
  if (!slug) return null;
  const entry = (Object.entries(slugMap) as [JobType, string][]).find(([, s]) => s === slug);
  return entry ? entry[0] : null;
}

/**
 * { jobType: 'keramik_lantai', dims: { p: 3, l: 4 } } → "?job=keramik&p=3&l=4&tier=standar"
 * t hanya untuk pekerjaan dinding. pintu/jendela hanya ditulis bila lebih dari 0.
 */
export function buildPermalink(
  jobType: JobType,
  dims: CalcDims,
  tier: Tier = 'standar'
): string {
  const params = new URLSearchParams();
  params.set('job', jobToSlug(jobType));
  params.set('p', String(dims.p));
  params.set('l', String(dims.l));
  if (dims.t !== undefined) params.set('t', String(dims.t));
  params.set('tier', tier);
  if (dims.pintu !== undefined && dims.pintu > 0) params.set('pintu', String(dims.pintu));
  if (dims.jendela !== undefined && dims.jendela > 0) params.set('jendela', String(dims.jendela));
  return `?${params.toString()}`;
}

function bacaAngka(value: string | null): number | null {
  if (value === null || value.trim() === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0 || n > 200) return null;
  return n;
}

/** Kosong → 0; selain itu harus bilangan bulat 0..50. Nilai rusak → null. */
function bacaBukaan(value: string | null): number | null {
  if (value === null || value.trim() === '') return 0;
  const n = Number(value);
  if (!Number.isFinite(n) || !Number.isInteger(n) || n < 0 || n > BATAS_MAKS_BUKAAN) return null;
  return n;
}

function bacaTier(value: string | null): Tier {
  return TIERS.includes(value as Tier) ? (value as Tier) : 'standar';
}

export function parsePermalink(search: string): PermalinkData | null {
  const params = new URLSearchParams(search);
  const jobType = slugToJob(params.get('job'));
  if (!jobType) return null;

  const p = bacaAngka(params.get('p'));
  const l = bacaAngka(params.get('l'));
  if (p === null || l === null) return null;

  const tier = bacaTier(params.get('tier'));

  if (needsTinggi(jobType)) {
    const t = bacaAngka(params.get('t')) ?? 2.5;
    const pintu = bacaBukaan(params.get('pintu'));
    const jendela = bacaBukaan(params.get('jendela'));
    if (pintu === null || jendela === null) return null;
    return {
      jobType,
      tier,
      dims: {
        p,
        l,
        t,
        ...(pintu > 0 ? { pintu } : {}),
        ...(jendela > 0 ? { jendela } : {}),
      },
    };
  }
  return { jobType, tier, dims: { p, l } };
}
