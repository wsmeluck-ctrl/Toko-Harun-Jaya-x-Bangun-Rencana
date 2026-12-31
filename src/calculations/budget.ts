import { WASTE_DEFAULT, calculate } from '@/calculations/engine';
import { TINGGI_DINDING_DEFAULT } from '@/calculations/luas';
import { TIERS } from '@/data/hargaTier';
import { presets } from '@/data/presets';
import type {
  BudgetPriority,
  BudgetRecommendation,
  CalcDims,
  Preset,
  Tier,
  VarianBata,
} from '@/types';

function dimsPreset(preset: Preset): CalcDims {
  if (preset.job === 'keramik_lantai') return { p: preset.p, l: preset.l };
  return {
    p: preset.p,
    l: preset.l,
    t: preset.t ?? TINGGI_DINDING_DEFAULT,
    pintu: 0,
    jendela: 0,
  };
}

/** Budget maksimal: bilangan bulat rupiah ≥ 0; nilai tidak valid → 0. */
export function batasBudget(nilai: number): number {
  if (!Number.isFinite(nilai) || nilai <= 0) return 0;
  return Math.floor(nilai);
}

/**
 * Evaluasi semua preset × tier (Hemat/Standar/Premium) yang totalnya ≤ budget.
 * Hasil diurutkan dari total terbesar (paling mendekati budget).
 */
export function rekomendasiBudget(
  budgetMax: number,
  prioritas: BudgetPriority = 'semua',
  waste: number = WASTE_DEFAULT,
  varian: VarianBata = 'merah'
): BudgetRecommendation[] {
  const batas = batasBudget(budgetMax);
  if (batas === 0) return [];

  const daftarPreset = presets.filter(
    (p) => prioritas === 'semua' || p.job === prioritas
  );

  const hasil: BudgetRecommendation[] = [];
  for (const preset of daftarPreset) {
    const dims = dimsPreset(preset);
    for (const tier of TIERS) {
      try {
        const result = calculate(preset.job, dims, tier, waste, varian);
        if (result.total <= batas) {
          hasil.push({
            preset,
            tier,
            result,
            budget_max: batas,
            sisa: batas - result.total,
          });
        }
      } catch {
        // Preset tidak valid untuk engine: lewati.
      }
    }
  }

  const urutanTier = (t: Tier) => TIERS.indexOf(t);
  return hasil.sort(
    (a, b) =>
      b.result.total - a.result.total ||
      a.preset.label.localeCompare(b.preset.label) ||
      urutanTier(a.tier) - urutanTier(b.tier)
  );
}

/** Format input budget: 500000 → "500.000". Kosong bila bukan angka. */
export function formatInputBudget(teks: string): string {
  const digit = teks.replace(/\D/g, '');
  if (digit === '') return '';
  const n = Number(digit);
  if (!Number.isFinite(n)) return '';
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(n);
}

/** "Rp 500.000" → 500000; kosong/tidak valid → 0. */
export function parseInputBudget(teks: string): number {
  const digit = teks.replace(/\D/g, '');
  if (digit === '') return 0;
  const n = Number(digit);
  return Number.isFinite(n) ? batasBudget(n) : 0;
}
