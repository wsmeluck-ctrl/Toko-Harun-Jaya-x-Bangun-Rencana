import { formulas } from '@/formulas/registry';
import { produk } from '@/data/produk';
import type { JobType, CalculationResult, MaterialResult } from '@/types';

const jobLabels: Record<JobType, string> = {
  keramik_lantai: 'Keramik Lantai',
  pengecatan: 'Pengecatan Dinding',
  pasangan_bata: 'Pasangan Bata',
};

export function calculate(
  jobType: JobType,
  dims: { p: number; l: number; t?: number }
): CalculationResult {
  const jobFormulas = formulas.filter((f) => f.job_type === jobType);
  const area = dims.p * dims.l;

  const materials: MaterialResult[] = jobFormulas.map((f) => {
    const product = produk.find((p) => p.id === f.material_id);
    if (!product) throw new Error(`Product not found: ${f.material_id}`);

    const quantity = f.formula(dims);
    const subtotal = quantity * product.price;

    return {
      material_id: f.material_id,
      name: product.name,
      quantity,
      unit: f.unit,
      unit_price: product.price,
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
    dimensions: dims,
    area,
    materials,
    total,
  };
}
