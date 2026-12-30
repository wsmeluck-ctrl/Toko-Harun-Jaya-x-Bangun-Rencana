import type { Product } from '@/types';

export const SEMUA_KATEGORI = 'Semua';

/** Daftar kategori unik, urut sesuai kemunculan produk. */
export function daftarKategori(products: Product[]): string[] {
  const seen: string[] = [];
  for (const p of products) {
    if (!seen.includes(p.category)) seen.push(p.category);
  }
  return seen;
}

export function filterProduk(products: Product[], kategori: string): Product[] {
  if (kategori === SEMUA_KATEGORI) return products;
  return products.filter((p) => p.category === kategori);
}
