import { hitungLuas, TINGGI_DINDING_DEFAULT } from '@/calculations/luas';
import { formulas } from '@/formulas/registry';
import type { FormulaInput } from '@/formulas/registry';
import { produk } from '@/data/produk';
import { cariProduk } from '@/data/varian';
import { TIERS, hargaUntukTier, tierLabel } from '@/data/hargaTier';
import type {
  CalcDims,
  CalculationResult,
  JobType,
  MaterialResult,
  Tier,
  VarianBata,
} from '@/types';

const jobLabels: Record<JobType, string> = {
  keramik_lantai: 'Keramik Lantai',
  pengecatan: 'Pengecatan Dinding',
  pasangan_bata: 'Pasangan Bata',
};

/** Porsi waste default: 5% buat pecah / potong. */
export const WASTE_DEFAULT = 0.05;
/** Batas atas slider waste: 10%. */
export const WASTE_MAKS = 0.1;

/** Batasi waste ke rentang 0–10%. Nilai tidak valid → default 5%. */
export function batasWaste(waste: number): number {
  if (!Number.isFinite(waste)) return WASTE_DEFAULT;
  return Math.min(WASTE_MAKS, Math.max(0, waste));
}

export function calculate(
  jobType: JobType,
  dims: CalcDims,
  tier: Tier = 'standar',
  waste: number = WASTE_DEFAULT,
  varian: VarianBata = 'merah'
): CalculationResult {
  const breakdown = hitungLuas(jobType, dims);
  const v: VarianBata = jobType === 'pasangan_bata' ? varian : 'merah';
  const jobFormulas = formulas.filter(
    (f) => f.job_type === jobType && (f.varian === undefined || f.varian === v)
  );
  const w = batasWaste(waste);

  const input: FormulaInput = {
    p: dims.p,
    l: dims.l,
    t: dims.t ?? TINGGI_DINDING_DEFAULT,
    pintu: breakdown.pintu,
    jendela: breakdown.jendela,
    luas: breakdown.efektif,
    waste: w,
  };

  const materials: MaterialResult[] = jobFormulas.map((f) => {
    const product = produk.find((p) => p.id === f.material_id) ?? cariProduk(f.material_id);
    if (!product) throw new Error(`Product not found: ${f.material_id}`);

    const unit_price = hargaUntukTier(product.id, product.price, tier);
    const quantity = f.formula(input);
    const subtotal = quantity * unit_price;

    return {
      material_id: f.material_id,
      name: product.name,
      quantity,
      unit: f.unit,
      unit_price,
      subtotal,
      price_status: product.price_status,
      assumptions: f.assumptions,
      validation_status: f.validation_status,
    };
  });

  const total = materials.reduce((sum, m) => sum + m.subtotal, 0);

  return {
    job_type: jobType,
    job_label: jobLabels[jobType],
    tier,
    ...(jobType === 'pasangan_bata' ? { varian: v } : {}),
    waste: w,
    dimensions:
      jobType === 'keramik_lantai'
        ? { p: dims.p, l: dims.l, ...(dims.areas && dims.areas.length > 1 ? { areas: dims.areas } : {}) }
        : {
            p: dims.p,
            l: dims.l,
            t: input.t,
            pintu: breakdown.pintu,
            jendela: breakdown.jendela,
            ...(dims.areas && dims.areas.length > 1 ? { areas: dims.areas } : {}),
          },
    area: breakdown.efektif,
    areas: breakdown.areas,
    jumlah_bidang: breakdown.areas.length,
    breakdown,
    materials,
    total,
  };
}

export type TierTotal = { tier: Tier; label: string; total: number };

/** Total estimasi untuk ketiga tier (Hemat, Standar, Premium) dengan dimensi dan waste yang sama. */
export function compareTiers(
  jobType: JobType,
  dims: CalcDims,
  waste: number = WASTE_DEFAULT,
  varian: VarianBata = 'merah'
): TierTotal[] {
  return TIERS.map((tier) => ({
    tier,
    label: tierLabel[tier],
    total: calculate(jobType, dims, tier, waste, varian).total,
  }));
}
