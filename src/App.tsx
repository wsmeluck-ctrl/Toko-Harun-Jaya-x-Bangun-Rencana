import { useEffect, useState } from 'react';
import StripeDivider from '@/components/StripeDivider';
import StickyWa from '@/components/StickyWa';
import { ToastProvider } from '@/components/ToastProvider';
import CalculatorSection from '@/features/calculator/CalculatorSection';
import CatalogSection from '@/features/catalog/CatalogSection';
import Footer from '@/features/footer/Footer';
import Hero from '@/features/hero/Hero';
import HowItWorks from '@/features/how-it-works/HowItWorks';
import Navbar from '@/features/navbar/Navbar';
import StoreSection from '@/features/store/StoreSection';
import { fetchStore } from '@/services/store';
import AdminPage from '@/features/admin/AdminPage';
import { CatalogCartProvider } from '@/contexts/CatalogCartContext';
import CartDrawer from '@/features/cart/CartDrawer';
import StickyCartBar from '@/components/StickyCartBar';
import AlurGuide from '@/components/AlurGuide';

const KEY_LAPANGAN = 'bangunrencana_lapangan';

/** Hash yang harus scroll ke bagian tertentu di beranda */
const ID_BAGIAN = ['kalkulator', 'toko'];

type Halaman = 'beranda' | 'katalog' | 'alur';

// Ubah /alur menjadi /#alur supaya navigasi cukup lewat hash
if (typeof window !== 'undefined' && window.location.pathname.startsWith('/alur')) {
  window.history.replaceState(null, '', `/${window.location.hash || '#alur'}`);
}

function hashKeHalaman(hash: string): Halaman {
  const h = hash.replace('#', '').toLowerCase();
  if (h === 'katalog') return 'katalog';
  if (h === 'alur') return 'alur';
  return 'beranda';
}

export default function App() {
  const [lapangan, setLapangan] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(KEY_LAPANGAN) === '1';
    } catch {
      return false;
    }
  });

  const [halaman, setHalaman] = useState<Halaman>(() =>
    hashKeHalaman(window.location.hash),
  );
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('field-mode', lapangan);
    try {
      window.localStorage.setItem(KEY_LAPANGAN, lapangan ? '1' : '0');
    } catch {
      // abaikan bila localStorage diblokir
    }
  }, [lapangan]);

  useEffect(() => {
    function onHash() {
      setHalaman(hashKeHalaman(window.location.hash));
      const id = window.location.hash.replace('#', '');
      if (ID_BAGIAN.includes(id)) {
        window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 0);
      }
    }
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const isAdmin =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

  useEffect(() => {
    if (isAdmin) return;
    void fetchStore();
  }, [isAdmin]);

  useEffect(() => {
    const id = window.location.hash.replace('#', '');
    if (ID_BAGIAN.includes(id)) {
      document.getElementById(id)?.scrollIntoView();
      return;
    }
    window.scrollTo(0, 0);
  }, [halaman]);

  useEffect(() => {
    const open = () => setCartOpen(true);
    window.addEventListener('cart:open', open);
    return () => window.removeEventListener('cart:open', open);
  }, []);

  if (isAdmin) {
    return (
      <ToastProvider>
        <AdminPage />
      </ToastProvider>
    );
  }

  return (
    <ToastProvider>
      <CatalogCartProvider>
        <a
          href="#kalkulator"
          className="no-print sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:border focus:border-dark focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-dark"
        >
          Lewati ke kalkulator
        </a>
        <Navbar lapangan={lapangan} onToggleLapangan={() => setLapangan((v) => !v)} />
        <main>
          {halaman === 'beranda' && (
            <>
              <Hero />
              <StripeDivider />
              <HowItWorks />
              <CalculatorSection />
              <StoreSection />
            </>
          )}
          {halaman === 'katalog' && <CatalogSection />}
          {halaman === 'alur' && <AlurGuide />}
        </main>
        <Footer />
        <StickyWa />
        <StickyCartBar onOpen={() => setCartOpen(true)} />
        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      </CatalogCartProvider>
    </ToastProvider>
  );
}