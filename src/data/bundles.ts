export type BundleItem = { productId: string; qty: number };

export type Bundle = {
  id: string;
  title: string;
  description: string;
  items: BundleItem[];
  image_url?: string;
};

export const bundles: Bundle[] = [
  {
    id: 'paket-kamar-mandi-2x2',
    title: 'Paket Kamar Mandi 2×2',
    description: 'Keramik, perekat, dan nat untuk kamar mandi kecil.',
    items: [
      { productId: 'P-05', qty: 3 },
      { productId: 'P-08', qty: 1 },
      { productId: 'P-09', qty: 1 },
    ],
  },
  {
    id: 'paket-cat-kamar-3x4',
    title: 'Paket Cat Kamar 3×4',
    description: 'Cat dinding untuk kamar 3×4 (2 kaleng).',
    items: [
      { productId: 'P-06', qty: 2 },
    ],
  },
  {
    id: 'paket-dinding-3x4',
    title: 'Paket Dinding 3×4',
    description: 'Bata, semen, dan pasir untuk dinding 3×4.',
    items: [
      { productId: 'P-04', qty: 2450 },
      { productId: 'P-01', qty: 4 },
      { productId: 'P-03', qty: 1 },
    ],
  },
  {
    id: 'paket-cor-lantai-3x3',
    title: 'Paket Cor Lantai 3×3',
    description: 'Semen, pasir, dan batu split untuk cor lantai 3×3.',
    items: [
      { productId: 'P-01', qty: 5 },
      { productId: 'P-03', qty: 2 },
      { productId: 'P-11', qty: 1 },
    ],
  },
];
