import type { Tier } from '@/types';

export const TIERS: Tier[] = ['hemat', 'standar', 'premium'];

export const tierLabel: Record<Tier, string> = {
  hemat: 'Hemat',
  standar: 'Standar',
  premium: 'Premium',
};

/** Harga simulasi per tier untuk produk yang dipakai kalkulator. */
export const hargaTier: Record<string, Record<Tier, number>> = {
  'P-05': { hemat: 45000, standar: 65000, premium: 95000 },
  'P-08': { hemat: 40000, standar: 55000, premium: 75000 },
  'P-09': { hemat: 18000, standar: 25000, premium: 35000 },
  'P-06': { hemat: 90000, standar: 135000, premium: 180000 },
  'P-04': { hemat: 750, standar: 900, premium: 1200 },
  'P-01': { hemat: 45000, standar: 52000, premium: 60000 },
  'P-03': { hemat: 220000, standar: 250000, premium: 290000 },
  'P-16': { hemat: 7500, standar: 9500, premium: 12000 },
};

/** Harga satuan produk untuk tier tertentu. Tier default: standar. */
export function hargaUntukTier(productId: string, hargaDasar: number, tier: Tier): number {
  return hargaTier[productId]?.[tier] ?? hargaDasar;
}
