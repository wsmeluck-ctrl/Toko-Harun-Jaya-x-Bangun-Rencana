import type { CalcDims, JobType } from '@/types';
import { formatQty as q } from '@/utils/format';

/**
 * Input rumus. `luas` adalah luas acuan yang sudah dihitung di calculations/luas.ts:
 * - keramik_lantai: luas lantai (p × l)
 * - pengecatan / pasangan_bata: luas dinding efektif 4 sisi − pintu − jendela
 * `waste` adalah porsi waste (0–0.1); default 0.05. Hanya keramik dan bata yang memakai waste.
 */
export type FormulaInput = CalcDims & { t: number; luas: number; waste: number };

export type Formula = {
  job_type: JobType;
  material_id: string; // references Product.id
  /** Hanya untuk pasangan_bata: 'merah' (default) atau 'hebel'. */
  varian?: 'merah' | 'hebel';
  name: string;
  formula: (input: FormulaInput) => number;
  expression: string; // rumus yang ditampilkan di Mode Tukang
  steps: (input: FormulaInput) => string[]; // langkah hitung untuk modal asumsi
  unit: string; // unit beli (dus/sak/kaleng/buah)
  assumptions: string[];
  validation_status:'draft' | 'validated';
};

export const formulas: Formula[] = [
  // KERAMIK LANTAI — luas = p × l
  {
    job_type: 'keramik_lantai',
    material_id: 'P-05',
    name: 'Keramik 40×40 cm',
    formula: ({ luas, waste }) => Math.ceil((luas / 1.44) * (1 + waste)),
    expression: 'ceil(luas ÷ 1,44 × (1 + waste))',
    steps: ({ luas, waste }) => {
      const faktor = 1 + waste;
      const mentah = (luas / 1.44) * faktor;
      return [
        `luas = p × l = ${q(luas)} m²`,
        `waste = ${q(waste * 100)}%`,
        `ceil(${q(luas)} ÷ 1,44 × ${q(faktor)})`,
        `= ceil(${q(mentah)})`,
        `= ${q(Math.ceil(mentah))} dus`,
      ];
    },
    unit: 'dus',
    assumptions: [
      'Luas lantai = p × l',
      '1 dus = 1,44 m² (6 keping 40×40 cm)',
      'Waste 5% buat pecah (bisa diubah 0–10%)',
    ],
    validation_status: 'validated',
  },
  {
    job_type: 'keramik_lantai',
    material_id: 'P-08',
    name: 'Semen Perekat Keramik',
    formula: ({ luas }) => Math.ceil(luas * 0.1), // sak
    expression: 'ceil(luas × 0,1)',
    steps: ({ luas }) => {
      const mentah = luas * 0.1;
      return [
        `luas = p × l = ${q(luas)} m²`,
        `ceil(${q(luas)} × 0,1)`,
        `= ceil(${q(mentah)})`,
        `= ${q(Math.ceil(mentah))} sak`,
      ];
    },
    unit: 'sak',
    assumptions: ['Luas lantai = p × l', '0,1 sak per m²', 'Tebal perekat 1 cm'],
    validation_status: 'validated',
  },
  {
    job_type: 'keramik_lantai',
    material_id: 'P-09',
    name: 'Nat Keramik',
    formula: ({ luas }) => Math.ceil(luas / 20), // kemasan
    expression: 'ceil(luas ÷ 20)',
    steps: ({ luas }) => {
      const mentah = luas / 20;
      return [
        `luas = p × l = ${q(luas)} m²`,
        `ceil(${q(luas)} ÷ 20)`,
        `= ceil(${q(mentah)})`,
        `= ${q(Math.ceil(mentah))} kemasan`,
      ];
    },
    unit: 'kemasan',
    assumptions: ['Luas lantai = p × l', '1 kemasan untuk 20 m²'],
    validation_status: 'validated',
  },

  // PENGECATAN — luas = luas dinding efektif (4 sisi − pintu − jendela)
  {
    job_type: 'pengecatan',
    material_id: 'P-06',
    name: 'Cat Vinilex 5 kg',
    formula: ({ luas }) => Math.ceil((luas * 2) / 35), // kaleng: 2 lapis, 1 kaleng ≈ 3,5 L, 10 m²/L
    expression: 'ceil(luas × 2 ÷ 35)',
    steps: ({ luas }) => {
      const mentah = (luas * 2) / 35;
      return [
        `luas = luas dinding efektif = ${q(luas)} m²`,
        `ceil(${q(luas)} × 2 ÷ 35)`,
        `= ceil(${q(mentah)})`,
        `= ${q(Math.ceil(mentah))} kaleng`,
      ];
    },
    unit: 'kaleng',
    assumptions: [
      'Luas = luas dinding efektif (4 sisi − pintu − jendela)',
      '2 lapis cat',
      'Coverage 10 m²/L',
      '1 kaleng ≈ 3,5 L → 35 m² per lapis',
    ],
    validation_status: 'validated',
  },

  // PASANGAN BATA — luas = luas dinding efektif (4 sisi − pintu − jendela)
  {
    job_type: 'pasangan_bata',
    material_id: 'P-04',
    varian: 'merah',
    name: 'Bata Merah',
    formula: ({ luas, waste }) => Math.ceil(luas * 70 * (1 + waste)),
    expression: 'ceil(luas × 70 × (1 + waste))',
    steps: ({ luas, waste }) => {
      const faktor = 1 + waste;
      const mentah = luas * 70 * faktor;
      return [
        `luas = luas dinding efektif = ${q(luas)} m²`,
        `waste = ${q(waste * 100)}%`,
        `ceil(${q(luas)} × 70 × ${q(faktor)})`,
        `= ceil(${q(mentah)})`,
        `= ${q(Math.ceil(mentah))} buah`,
      ];
    },
    unit: 'buah',
    assumptions: [
      'Luas = luas dinding efektif (4 sisi − pintu − jendela)',
      '70 bata per m²',
      'Waste 5% buat pecah (bisa diubah 0–10%)',
      'Campuran 1:4',
    ],
    validation_status: 'validated',
  },
  // Varian hebel (swap material): 1 m² = 8,3 buah (validated)
  {
    job_type: 'pasangan_bata',
    material_id: 'P-16',
    varian: 'hebel',
    name: 'Bata Hebel 60×20×10 cm',
    formula: ({ luas, waste }) => Math.ceil(luas * 8.3 * (1 + waste)),
    expression: 'ceil(luas × 8,3 × (1 + waste))',
    steps: ({ luas, waste }) => {
      const faktor = 1 + waste;
      const mentah = luas * 8.3 * faktor;
      return [
        `luas = luas dinding efektif = ${q(luas)} m²`,
        `waste = ${q(waste * 100)}%`,
        `ceil(${q(luas)} × 8,3 × ${q(faktor)})`,
        `= ceil(${q(mentah)})`,
        `= ${q(Math.ceil(mentah))} buah`,
      ];
    },
    unit: 'buah',
    assumptions: [
      'Luas = luas dinding efektif (4 sisi − pintu − jendela)',
      '8,3 hebel per m² (60×20×10 cm, tebal spesi 1 cm)',
      'Waste 5% buat pecah (bisa diubah 0–10%)',
      'Semen perekat dihitung sama dengan campuran 1:4 (validated)',
    ],
    validation_status: 'validated',
  },
  {
    job_type: 'pasangan_bata',
    material_id: 'P-01',
    name: 'Semen Gresik 40 kg',
    formula: ({ luas }) => Math.ceil(luas * 0.1), // sak
    expression: 'ceil(luas × 0,1)',
    steps: ({ luas }) => {
      const mentah = luas * 0.1;
      return [
        `luas = luas dinding efektif = ${q(luas)} m²`,
        `ceil(${q(luas)} × 0,1)`,
        `= ceil(${q(mentah)})`,
        `= ${q(Math.ceil(mentah))} sak`,
      ];
    },
    unit: 'sak',
    assumptions: [
      'Luas = luas dinding efektif (4 sisi − pintu − jendela)',
      '0,1 sak per m²',
      'Campuran 1:4',
    ],
    validation_status: 'validated',
  },
  {
    job_type: 'pasangan_bata',
    material_id: 'P-03',
    name: 'Pasir Pasang',
    formula: ({ luas }) => Math.ceil(luas * 0.02 * 2) / 2, // m³, bulat ke 0.5
    expression: 'ceil(luas × 0,02 × 2) ÷ 2',
    steps: ({ luas }) => {
      const mentah = luas * 0.02 * 2;
      return [
        `luas = luas dinding efektif = ${q(luas)} m²`,
        `ceil(${q(luas)} × 0,02 × 2) ÷ 2`,
        `= ceil(${q(mentah)}) ÷ 2`,
        `= ${q(Math.ceil(mentah) / 2)} m³`,
      ];
    },
    unit: 'm³',
    assumptions: [
      'Luas = luas dinding efektif (4 sisi − pintu − jendela)',
      '0,02 m³ per m²',
      'Pembulatan ke 0,5 m³',
    ],
    validation_status: 'validated',
  },
];
