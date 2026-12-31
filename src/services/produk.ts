import { produk as dataProduk } from '@/data/produk';
import { getDemoImage } from '@/utils/demoImages';
import { supabase } from '@/lib/supabase';
import type { Product, PriceStatus } from '@/types';

export const PRODUK_LOCAL_KEY = 'bangunrencana_products';
export const ADMIN_PRODUCTS_DEMO_KEY = 'bangunrencana_admin_products';

type ProdukRow = {
  id: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  price_status: PriceStatus;
  description: string | null;
  specs?: string[] | null;
  fungsi?: string | null;
  wireframe_kind?: string | null;
  related_ids?: string[] | null;
  image_url: string | null;
  stock_status?: string | null;
  is_active?: boolean | null;
  updated_at?: string | null;
  tier_prices?: { hemat?: number; standar?: number; premium?: number } | null;
  spec?: string | null;
};

function readProductOverrides(): Record<string, { price: number; price_status: PriceStatus }> {
  try {
    if (typeof window === 'undefined') return {};
    const raw = window.localStorage.getItem(PRODUK_LOCAL_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function setProductLocal(id: string, price: number, price_status: PriceStatus): void {
  try {
    if (typeof window === 'undefined') return;
    const cur = readProductOverrides();
    cur[id] = { price, price_status };
    window.localStorage.setItem(PRODUK_LOCAL_KEY, JSON.stringify(cur));
  } catch {
    // abaikan
  }
}

function readDemoProducts(): Product[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(ADMIN_PRODUCTS_DEMO_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Product[]) : [];
  } catch {
    return [];
  }
}

export function setDemoProducts(products: Product[]): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(ADMIN_PRODUCTS_DEMO_KEY, JSON.stringify(products));
  } catch {
    // abaikan
  }
}

export function upsertDemoProduct(p: Product): void {
  const cur = readDemoProducts();
  const idx = cur.findIndex((x) => x.id === p.id);
  if (idx >= 0) cur[idx] = { ...cur[idx], ...p, updated_at: new Date().toISOString() };
  else cur.push({ ...p, is_active: p.is_active ?? true, updated_at: new Date().toISOString() });
  setDemoProducts(cur);
}

export function removeDemoProduct(id: string): void {
  const cur = readDemoProducts().filter((p) => p.id !== id);
  setDemoProducts(cur);
}

function rowToProduct(row: ProdukRow): Product {
  const local = dataProduk.find((p) => p.id === row.id);
  return {
    id: row.id,
    name: row.name ?? local?.name ?? row.id,
    category: row.category ?? local?.category ?? 'Lainnya',
    unit: row.unit ?? local?.unit ?? 'buah',
    price: Number(row.price ?? local?.price ?? 0),
    price_status: row.price_status ?? local?.price_status ?? 'simulation',
    stock_status: (row.stock_status as Product['stock_status']) ?? undefined,
    description: row.description ?? local?.description ?? '',
    specs: Array.isArray(row.specs) ? row.specs : local?.specs,
    fungsi: row.fungsi ?? local?.fungsi,
    wireframe_kind: (row.wireframe_kind as Product['wireframe_kind']) ?? local?.wireframe_kind,
    related_ids: Array.isArray(row.related_ids) ? row.related_ids : local?.related_ids,
    image_url: row.image_url ?? getDemoImage(row.id) ?? local?.image_url ?? undefined,
    tier_prices: row.tier_prices ?? local?.tier_prices,
    is_active: row.is_active ?? true,
    updated_at: row.updated_at ?? undefined,
    spec: row.spec ?? local?.spec,
  };
}

export async function fetchProduk(options: { includeInactive?: boolean } = {}): Promise<Product[]> {
  const includeInactive = options.includeInactive ?? false;
  // demo mode fallback products
  const demoProducts = readDemoProducts();

  if (!supabase) {
    const overrides = readProductOverrides();
    const base = dataProduk.map((p) => {
      const demo = getDemoImage(p.id);
      const baseP = demo && !p.image_url ? { ...p, image_url: demo } : p;
      return overrides[p.id] ? { ...baseP, price: overrides[p.id].price, price_status: overrides[p.id].price_status } : baseP;
    });
    const demoMap = new Map(demoProducts.map((p) => [p.id, p]));
    const merged = base.map((p) => (demoMap.has(p.id) ? { ...p, ...demoMap.get(p.id) } : p));
    const ids = new Set(merged.map((p) => p.id));
    const extras = demoProducts.filter((p) => !ids.has(p.id));
    let result = [...merged, ...extras];
    if (!includeInactive) result = result.filter((p) => p.is_active !== false);
    return result;
  }

  const query = supabase
    .from('produk')
    .select('id,name,category,unit,price,price_status,description,image_url,stock_status,is_active,updated_at,specs,fungsi,wireframe_kind,related_ids,tier_prices,spec')
    .order('id');

  const timeout = new Promise<{ data: null; error: { message: string } }>((resolve) =>
    setTimeout(() => resolve({ data: null, error: { message: 'timeout' } }), 4000)
  );
  const { data, error } = await Promise.race([query, timeout]);

  let result: Product[];
  if (error || !data || data.length === 0) {
    console.warn('[produkService] Supabase gagal/kosong, pakai data lokal:', error?.message);
    result = dataProduk;
  } else {
    const fromDb = (data as ProdukRow[]).map(rowToProduct);
    const dbIds = new Set(fromDb.map((p) => p.id));
    const extras = dataProduk.filter((p) => !dbIds.has(p.id));
    result = [...fromDb, ...extras];
  }

  // merge demo products (created offline or overrides)
  const demoMap = new Map(demoProducts.map((p) => [p.id, p]));
  result = result.map((p) => (demoMap.has(p.id) ? { ...p, ...demoMap.get(p.id) } : p));
  const dbIds = new Set(result.map((p) => p.id));
  const demoExtras = demoProducts.filter((p) => !dbIds.has(p.id));
  result = [...result, ...demoExtras];

  const overrides = readProductOverrides();
  result = result.map((p) => {
    const demo = getDemoImage(p.id);
    const base = demo && !p.image_url ? { ...p, image_url: demo } : p;
    return overrides[p.id] ? { ...base, price: overrides[p.id].price, price_status: overrides[p.id].price_status } : base;
  });

  if (!includeInactive) result = result.filter((p) => p.is_active !== false);
  return result;
}

export async function fetchProdukByKategori(kategori: string): Promise<Product[]> {
  const semua = await fetchProduk();
  if (kategori === 'Semua' || !kategori) return semua;
  return semua.filter((p) => p.category === kategori);
}
