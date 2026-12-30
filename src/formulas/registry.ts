import type { JobType } from '@/types';

export type Formula = {
  job_type: JobType;
  material_id: string; // references Product.id
  name: string;
  formula: (dims: { p: number; l: number; t?: number }) => number;
  expression: string; // rumus yang ditampilkan di Mode Tukang
  unit: string; // unit beli (dus/sak/kaleng/buah)
  assumptions: string[];
  validation_status: 'draft';
};

export const formulas: Formula[] = [
  // KERAMIK LANTAI
  {
    job_type: 'keramik_lantai',
    material_id: 'P-05',
    name: 'Keramik 40×40 cm',
    formula: ({ p, l }) => Math.ceil(((p * l) / 1.44) * 1.05), // dus, waste 5%
    expression: 'ceil(p × l ÷ 1,44 × 1,05)',
    unit: 'dus',
    assumptions: ['1 dus = 1.44 m²', 'Waste 5%'],
    validation_status: 'draft',
  },
  {
    job_type: 'keramik_lantai',
    material_id: 'P-08',
    name: 'Semen Perekat Keramik',
    formula: ({ p, l }) => Math.ceil(p * l * 0.1), // sak
    expression: 'ceil(p × l × 0,1)',
    unit: 'sak',
    assumptions: ['0.1 sak per m²', 'Tebal perekat 1 cm'],
    validation_status: 'draft',
  },
  {
    job_type: 'keramik_lantai',
    material_id: 'P-09',
    name: 'Nat Keramik',
    formula: ({ p, l }) => Math.ceil((p * l) / 20), // kemasan
    expression: 'ceil(p × l ÷ 20)',
    unit: 'kemasan',
    assumptions: ['1 kemasan untuk 20 m²'],
    validation_status: 'draft',
  },

  // PENGECATAN
  {
    job_type: 'pengecatan',
    material_id: 'P-06',
    name: 'Cat Vinilex 5 kg',
    formula: ({ p, t = 2.5 }) => Math.ceil((p * t * 2) / 10), // kaleng, 2 lapis, 10 m²/L, 1 kaleng ~3.5L → simplifikasi
    expression: 'ceil(p × t × 2 ÷ 10), t default 2,5',
    unit: 'kaleng',
    assumptions: ['2 lapis', 'Coverage 10 m²/L', '1 kaleng ≈ 3.5 L'],
    validation_status: 'draft',
  },

  // PASANGAN BATA
  {
    job_type: 'pasangan_bata',
    material_id: 'P-04',
    name: 'Bata Merah',
    formula: ({ p, t = 2.5 }) => Math.ceil(p * t * 70 * 1.05), // buah, 70/m², waste 5%
    expression: 'ceil(p × t × 70 × 1,05)',
    unit: 'buah',
    assumptions: ['70 bata per m²', 'Waste 5%', 'Campuran 1:4'],
    validation_status: 'draft',
  },
  {
    job_type: 'pasangan_bata',
    material_id: 'P-01',
    name: 'Semen Gresik 40 kg',
    formula: ({ p, t = 2.5 }) => Math.ceil(p * t * 0.1), // sak
    expression: 'ceil(p × t × 0,1)',
    unit: 'sak',
    assumptions: ['0.1 sak per m²', 'Campuran 1:4'],
    validation_status: 'draft',
  },
  {
    job_type: 'pasangan_bata',
    material_id: 'P-03',
    name: 'Pasir Pasang',
    formula: ({ p, t = 2.5 }) => Math.ceil(p * t * 0.02 * 2) / 2, // m³, bulat ke 0.5
    expression: 'ceil(p × t × 0,02 × 2) ÷ 2',
    unit: 'm³',
    assumptions: ['0.02 m³ per m²', 'Pembulatan 0.5 m³'],
    validation_status: 'draft',
  },
];
