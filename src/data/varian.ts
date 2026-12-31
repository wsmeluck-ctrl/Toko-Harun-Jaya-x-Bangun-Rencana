import type { Product, VarianBata } from '@/types';

/**
 * Produk varian untuk swap material (tidak masuk katalog 15 produk utama).
 * Semua harga simulasi.
 */
export const produkTambahan: Product[] = [
  {
    id: 'P-16',
    name: 'Bata Hebel 60×20×10 cm',
    category: 'Bata',
    unit: 'buah',
    price: 9500,
    price_status: 'simulation',
    spec: '60×20×10 CM',
    description: 'Bata ringan / hebel, per buah',
  },
];

export const varianLabel: Record<VarianBata, string> = {
  merah: 'Bata Merah',
  hebel: 'Bata Hebel',
};

/** Cari produk di katalog utama atau produk tambahan. */
export function cariProduk(id: string): Product | undefined {
  return produkTambahan.find((p) => p.id === id);
}
