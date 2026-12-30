import type { JobType } from '@/types';
import { needsTinggi } from '@/features/calculator/validation';

const slugMap: Record<JobType, string> = {
  keramik_lantai: 'keramik',
  pengecatan: 'cat',
  pasangan_bata: 'bata',
};

export type PermalinkData = {
  jobType: JobType;
  dims: { p: number; l: number; t?: number };
};

export function jobToSlug(job: JobType): string {
  return slugMap[job];
}

export function slugToJob(slug: string | null): JobType | null {
  if (!slug) return null;
  const entry = (Object.entries(slugMap) as [JobType, string][]).find(([, s]) => s === slug);
  return entry ? entry[0] : null;
}

/** { jobType: 'keramik_lantai', dims: { p: 3, l: 4 } } → "?job=keramik&p=3&l=4" */
export function buildPermalink(jobType: JobType, dims: { p: number; l: number; t?: number }): string {
  const params = new URLSearchParams();
  params.set('job', jobToSlug(jobType));
  params.set('p', String(dims.p));
  params.set('l', String(dims.l));
  if (dims.t !== undefined) params.set('t', String(dims.t));
  return `?${params.toString()}`;
}

function bacaAngka(value: string | null): number | null {
  if (value === null || value.trim() === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0 || n > 200) return null;
  return n;
}

export function parsePermalink(search: string): PermalinkData | null {
  const params = new URLSearchParams(search);
  const jobType = slugToJob(params.get('job'));
  if (!jobType) return null;

  const p = bacaAngka(params.get('p'));
  const l = bacaAngka(params.get('l'));
  if (p === null || l === null) return null;

  if (needsTinggi(jobType)) {
    const t = bacaAngka(params.get('t')) ?? 2.5;
    return { jobType, dims: { p, l, t } };
  }
  return { jobType, dims: { p, l } };
}
