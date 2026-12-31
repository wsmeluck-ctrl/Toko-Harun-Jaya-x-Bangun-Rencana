export type JobType = 'keramik_lantai' | 'pengecatan' | 'pasangan_bata';

export type Tier = 'hemat' | 'standar' | 'premium';

/** Varian material untuk pasangan bata. Default: bata merah. */
export type VarianBata = 'merah' | 'hebel';

export type PriceStatus = 'confirmed' | 'simulation' | 'unavailable';

export type Product = {
  id: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  price_status: PriceStatus;
  stock_status?: 'ready' | 'preorder' | 'check_wa';
  description: string;
  specs?: string[];
  fungsi?: string;
  wireframe_kind?: 'semen' | 'bata' | 'keramik' | 'cat' | 'besi' | 'pipa' | 'pasir' | 'lainnya';
  related_ids?: string[];
  image_url?: string;
  tier_prices?: { hemat?: number; standar?: number; premium?: number };
  is_active?: boolean;
  updated_at?: string;
  /** Spesifikasi singkat untuk label tag katalog, mis. "40 KG", "40×40 CM". */
  spec?: string;
};

export type CartItem = {
  productId: string;
  name: string;
  unit: string;
  qty: number;
  unitPrice: number;
  priceStatus: PriceStatus;
};

export type CatalogSort = 'default' | 'harga-asc' | 'harga-desc' | 'nama-asc';

export type CatalogState = {
  products: Product[];
  loading: boolean;
  error: string | null;
  query: string;
  category: string;
  sort: CatalogSort;
  detailId: string | null;
};

export type CartState = { items: CartItem[] };

/** Satu bidang ruangan (multi-bidang). p = panjang, l = lebar, t = tinggi (meter). */
export type AreaInput = {
  id?: string;
  p: number;
  l: number;
  t?: number;
  label?: string;
};

/** Bidang yang sudah dihitung luasnya oleh luas.ts. */
export type AreaCalc = {
  id: string;
  label: string;
  p: number;
  l: number;
  t: number;
  luas: number;
  keliling: number;
};

/** Dimensi acuan hitung. p = panjang, l = lebar, t = tinggi (meter). pintu/jendela = jumlah bukaan.
 * Bila `areas` diisi (1–4 bidang), luas total = jumlah seluruh bidang. */
export type CalcDims = {
  p: number;
  l: number;
  t?: number;
  pintu?: number;
  jendela?: number;
  areas?: AreaInput[];
};

/** Satu bidang di state wizard. Semua angka bisa null sebelum diisi. */
export type WizardArea = {
  id: string;
  label: string;
  p: number | null;
  l: number | null;
  t: number | null;
};

/** Dimensi di state wizard. Semua angka bisa null sebelum diisi. */
export type WizardDims = {
  p: number | null;
  l: number | null;
  t: number | null;
  pintu: number | null;
  jendela: number | null;
  /** Daftar bidang (1–4). Bila kosong, wizard memakai p/l/t tunggal. */
  areas?: WizardArea[];
};

/** Rincian luas: lantai (p × l) atau dinding 4 sisi dikurangi pintu dan jendela. */
export type AreaBreakdown = {
  kind: 'lantai' | 'dinding';
  luas: number;
  keliling?: number;
  pintu: number;
  jendela: number;
  potongan_pintu: number;
  potongan_jendela: number;
  efektif: number;
  /** Rincian per bidang (selalu ada, minimal 1 bidang). */
  areas: AreaCalc[];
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
  tier: Tier;
  /** Varian bata yang dipakai (hanya untuk pasangan_bata). Default 'merah'. */
  varian?: VarianBata;
  /** Porsi waste yang dipakai (0–0.1). Default 0.05. */
  waste: number;
  dimensions: CalcDims;
  /** Luas acuan rumus: total luas lantai atau total luas dinding efektif seluruh bidang. */
  area: number;
  /** Rincian bidang yang dihitung (1–4). */
  areas: AreaCalc[];
  jumlah_bidang: number;
  breakdown: AreaBreakdown;
  materials: MaterialResult[];
  total: number;
};

export type WizardStep = 'pick' | 'input' | 'result';

export type WizardState = {
  step: WizardStep;
  jobType: JobType | null;
  dimensions: WizardDims;
  tier: Tier;
  result: CalculationResult | null;
  error: string | null;
  mode: 'awam' | 'tukang';
};

export type WizardAction =
  | { type: 'PICK_JOB'; jobType: JobType }
  | { type: 'SET_DIMENSIONS'; dimensions: WizardDims }
  | { type: 'CALCULATE'; result: CalculationResult }
  | { type: 'SET_TIER'; tier: Tier; result: CalculationResult }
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

/** Prioritas pekerjaan di Mode Budget-First. */
export type BudgetPriority = JobType | 'semua';

/** Satu paket preset × tier yang totalnya muat di budget. */
export type BudgetRecommendation = {
  preset: Preset;
  tier: Tier;
  result: CalculationResult;
  budget_max: number;
  sisa: number;
};

/** Satu baris log kalkulator (siap dikirim ke backend nanti). */
export type LogKalkulator = {
  job_type: JobType;
  areas: AreaCalc[];
  cutout: {
    pintu: number;
    jendela: number;
    potongan_pintu: number;
    potongan_jendela: number;
  };
  tier: Tier;
  budget_max?: number;
  total_estimate: number;
  timestamp: string;
};

/** Satu baris riwayat kalkulasi (localStorage, maks 5). */
export type HistoryEntry = {
  id: string;
  jobType: JobType;
  dims: CalcDims;
  tier: Tier;
  total: number;
  createdAt: number;
};
