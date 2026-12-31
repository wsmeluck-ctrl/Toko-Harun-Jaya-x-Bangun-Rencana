import { ShoppingCart } from 'lucide-react';
import { useCatalogCart } from '@/contexts/CatalogCartContext';
import { formatRp } from '@/utils/format';

type Props = { onOpen: () => void };

export default function StickyCartBar({ onOpen }: Props) {
  const { cart } = useCatalogCart();
  const items = cart.items;
  if (items.length === 0) return null;
  const qty = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="no-print fixed bottom-0 inset-x-0 z-40 flex h-12 items-center justify-between gap-2 border-t border-line bg-dark px-4 text-xs font-semibold text-white md:hidden"
    >
      <span className="flex items-center gap-2">
        <ShoppingCart className="h-4 w-4" aria-hidden="true" />
        {qty} item
      </span>
      <span className="tabular-nums">{formatRp(total)}</span>
      <span>Lihat Daftar Belanja</span>
    </button>
  );
}
