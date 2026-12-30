import StripeDivider from '@/components/StripeDivider';
import StickyWa from '@/components/StickyWa';
import CalculatorSection from '@/features/calculator/CalculatorSection';
import CatalogSection from '@/features/catalog/CatalogSection';
import Footer from '@/features/footer/Footer';
import Hero from '@/features/hero/Hero';
import HowItWorks from '@/features/how-it-works/HowItWorks';
import Navbar from '@/features/navbar/Navbar';
import StoreSection from '@/features/store/StoreSection';

export default function App() {
  return (
    <>
      <a
        href="#kalkulator"
        className="no-print sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:border focus:border-dark focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-dark"
      >
        Lewati ke kalkulator
      </a>
      <Navbar />
      <main>
        <Hero />
        <StripeDivider />
        <HowItWorks />
        <CalculatorSection />
        <StripeDivider />
        <CatalogSection />
        <StoreSection />
      </main>
      <Footer />
      <StickyWa />
    </>
  );
}
