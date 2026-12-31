import { useEffect, useRef, useState } from 'react';
import { Glasses, Menu, MessageCircle, ShoppingCart, X } from 'lucide-react';
import { useCatalogCart } from '@/contexts/CatalogCartContext';
import { useStore } from '@/services/store';
import logoHj from '../../../publik/Logo.png';
import { buatTautanWA } from '@/utils/format';

const links = [
  { href: '#kalkulator', label: 'Kalkulator' },
  { href: '#katalog', label: 'Katalog' },
  { href: '#alur', label: 'Alur kerja' },
];

export default function Navbar({
  lapangan = false,
  onToggleLapangan,
}: {
  lapangan?: boolean;
  onToggleLapangan?: () => void;
}) {
  const store = useStore();
  const { cart } = useCatalogCart();
  const totalQty = cart.items.reduce((s, i) => s + i.qty, 0);
  const wa = buatTautanWA(`Halo ${store.name}, saya mau tanya material.`);
  const [menuBuka, setMenuBuka] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Tutup menu saat Esc atau klik di luar.
  useEffect(() => {
    if (!menuBuka) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuBuka(false);
    }
    function onClick(e: MouseEvent) {
      const target = e.target as Node;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        !(buttonRef.current && buttonRef.current.contains(target))
      ) {
        setMenuBuka(false);
      }
    }
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [menuBuka]);

  // Tutup menu saat halaman berubah (navigasi hash).
  useEffect(() => {
    const close = () => setMenuBuka(false);
    window.addEventListener('hashchange', close);
    return () => window.removeEventListener('hashchange', close);
  }, []);

  function tutupMenu() {
    setMenuBuka(false);
  }

  return (
    <nav
      aria-label="Navigasi utama"
      className="sticky top-0 z-40 border-b border-line bg-background"
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 md:px-6">
        {/* Brand */}
<a
  href="#top"
  className="flex items-center gap-2.5 rounded-lg font-heading text-lg font-bold text-dark"
  onClick={tutupMenu}
>
  <img
    src={logoHj}
    alt="Logo Harun Jaya"
    className="h-9 w-9 shrink-0 rounded-full object-cover"
  />
  <span className="flex flex-col leading-tight">
    <span className="text-base font-bold md:text-lg">Bangun Rencana</span>
    <span className="text-[10px] font-medium text-muted">Alat hitung material</span>
  </span>
</a>

        {/* Desktop: tautan + tombol */}
        <ul className="hidden flex-1 items-center gap-4 text-sm md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="inline-flex min-h-[44px] items-center rounded-lg text-body underline-offset-4 hover:text-dark hover:underline"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            aria-pressed={lapangan}
            onClick={onToggleLapangan}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold active:border-b-2 ${
              lapangan
                ? 'border-dark bg-dark text-white'
                : 'border-line bg-white text-dark hover:border-dark'
            }`}
          >
            <Glasses className="h-4 w-4" aria-hidden="true" />
            Mode Lapangan
          </button>

          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-dark hover:border-dark"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Chat Toko
          </a>

          <button
            type="button"
            aria-label={`Buka daftar belanja (${totalQty} item)`}
            onClick={() => window.dispatchEvent(new CustomEvent('cart:open'))}
            className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-line bg-white px-3 py-2 text-dark hover:border-dark"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            {totalQty > 0 && (
              <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1 font-mono text-[11px] font-bold text-dark">
                {totalQty}
              </span>
            )}
          </button>
        </div>

        {/* Mobile: cart + hamburger */}
        <button
          type="button"
          aria-label={`Buka daftar belanja (${totalQty} item)`}
          onClick={() => window.dispatchEvent(new CustomEvent('cart:open'))}
          className="relative ml-auto inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-line bg-white text-dark hover:border-dark md:hidden"
        >
          <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          {totalQty > 0 && (
            <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1 font-mono text-[11px] font-bold text-dark">
              {totalQty}
            </span>
          )}
        </button>
        <button
          ref={buttonRef}
          type="button"
          aria-label={menuBuka ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={menuBuka}
          aria-controls="menu-mobile"
          onClick={(e) => {
            e.stopPropagation();
            setMenuBuka((v) => !v);
          }}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-line bg-white text-dark hover:border-dark md:hidden"
        >
          {menuBuka ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile: panel menu */}
      {menuBuka && (
        <div
          id="menu-mobile"
          ref={panelRef}
          className="border-t border-line bg-background px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={tutupMenu}
                  className="flex min-h-[44px] items-center rounded-lg px-2 text-sm font-medium text-body hover:bg-white hover:text-dark"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-col gap-2">
            <button
              type="button"
              aria-pressed={lapangan}
              onClick={() => {
                onToggleLapangan?.();
                tutupMenu();
              }}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold active:border-b-2 ${
                lapangan
                  ? 'border-dark bg-dark text-white'
                  : 'border-line bg-white text-dark hover:border-dark'
              }`}
            >
              <Glasses className="h-4 w-4" aria-hidden="true" />
              Mode Lapangan
            </button>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              onClick={tutupMenu}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-dark hover:border-dark"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Chat Toko
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}