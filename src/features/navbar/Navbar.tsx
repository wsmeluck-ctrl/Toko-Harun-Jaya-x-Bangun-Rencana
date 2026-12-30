import { HardHat, MessageCircle } from 'lucide-react';
import { store } from '@/data/store';
import { buatTautanWA } from '@/utils/format';

const links = [
  { href: '#kalkulator', label: 'Kalkulator' },
  { href: '#katalog', label: 'Katalog' },
  { href: '#toko', label: 'Toko' },
];

export default function Navbar() {
  const wa = buatTautanWA(`Halo ${store.name}, saya mau tanya material.`);

  return (
    <nav
      aria-label="Navigasi utama"
      className="sticky top-0 z-40 border-b border-line bg-background"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 md:px-6">
        <a
          href="#top"
          className="flex items-center gap-2 rounded-lg font-heading text-lg font-bold text-dark"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <HardHat className="h-4 w-4 text-dark" aria-hidden="true" />
          </span>
          BangunRencana
        </a>

        <ul className="order-3 flex w-full items-center gap-4 text-sm md:order-none md:ml-4 md:w-auto md:flex-1">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded-lg py-1 text-body underline-offset-4 hover:text-dark hover:underline"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-dark hover:border-dark"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Chat Toko
        </a>
      </div>
    </nav>
  );
}
