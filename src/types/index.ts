export type JobType = 'keramik_lantai' | 'pengecatan' | 'pasangan_bata';

export type PriceStatus = 'confirmed' | 'simulation' | 'unavailable';

export type Product = {
  id: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  price_status: PriceStatus;
  description?: string;
  image_url?: string;
};

export type MaterialResult = {
  material_id: string;
  name: string;
  quantity: number;
  unit: string;
  unit_price: number;
  subtotal: number;
  price_status: PriceStatus;
  assumptions: string[];
  validation_status: 'draft' | 'validated';
};

export type CalculationResult = {
  job_type: JobType;
  job_label: string;
  dimensions: { p: number; l: number; t?: number };
  area: number;
  materials: MaterialResult[];
  total: number;
};

export type WizardStep = 'pick' | 'input' | 'result';

export type WizardState = {
  step: WizardStep;
  jobType: JobType | null;
  dimensions: { p: number | null; l: number | null; t: number | null };
  result: CalculationResult | null;
  error: string | null;
  mode: 'awam' | 'tukang';
};

export type WizardAction =
  | { type: 'PICK_JOB'; jobType: JobType }
  | { type: 'SET_DIMENSIONS'; dimensions: WizardState['dimensions'] }
  | { type: 'CALCULATE'; result: CalculationResult }
  | { type: 'SET_ERROR'; error: string }
  | { type: 'BACK_TO_INPUT' }
  | { type: 'RESET' }
  | { type: 'TOGGLE_MODE' }
  | { type: 'RESTORE'; state: Partial<WizardState> };

export type Preset = {
  id: string;
  label: string;
  job: JobType;
  p: number;
  l: number;
  t?: number;
};
