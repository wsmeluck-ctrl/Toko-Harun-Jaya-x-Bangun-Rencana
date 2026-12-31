import { ArrowRight, Calculator, HardHat, MapPin } from 'lucide-react';
import Nota from '@/components/Nota';
import { useStore } from '@/services/store';
import { buatTautanWA } from '@/utils/format';
import { calculate } from '@/calculations/engine';
import { formatQty } from '@/utils/format';

/** Contoh hasil: dinding 3×4 m, tinggi 2,5 m — dihitung oleh engine yang sama. */
const contoh = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 });

export default function Hero() {
  const store = useStore();
  const wa = buatTautanWA(`Halo ${store.name}, saya mau tanya material untuk renovasi.`);
  return (
    <section
      id="top"
      className="no-print relative border-b border-line bg-background bg-dot-grid"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center md:gap-8 md:px-6 md:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-1 text-xs font-medium text-body">
            <HardHat className="h-3.5 w-3.5 text-primary-600" aria-hidden="true" />
            Untuk renovasi rumahan
          </span>

<h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight md:text-4xl">
  Toko Harun Jaya
  <span className="block">Bahan Bangunan Lengkap di Jatinom</span>
</h1>

          <p className="mt-4 max-w-lg text-base text-muted md:text-lg">
            Mau renovasi? Hitung dulu kebutuhan materialnya di sini, lalu pesan via WhatsApp.
          </p>

          <p className="mt-2 max-w-lg text-sm text-body">
            Toko Harun Jaya menyediakan alat hitung material bernama BangunRencana.
            Tulis ukuran ruangan, kami bantu hitung daftar belanjanya.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#kalkulator"
              data-press
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-dark hover:bg-orange-400 active:border-b-2 active:border-orange-700"
            >
              Mulai Hitung
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#katalog"
              data-press
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-white px-5 py-3 font-semibold text-dark hover:border-dark active:border-b-2 active:border-dark"
            >
              Lihat Katalog
            </a>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              data-press
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1da851] bg-wa px-5 py-3 font-semibold text-dark hover:brightness-95 active:border-b-2 active:border-[#1da851]"
            >
              Chat WhatsApp Toko
            </a>
          </div>

          <p className="mt-6 flex items-center gap-2 text-sm text-muted">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
            Dibuat untuk Toko Harun Jaya, Jatinom — Klaten
          </p>
        </div>

        {/* Meja kerja: grid blueprint biru pudar + tumpukan kertas nota */}
        <div className="bg-blueprint-blue p-3 md:p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[11px] uppercase tracking-wide text-muted">
              Contoh hasil — dinding 3×4 m
            </p>
            <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2 py-1 font-mono text-[10px] uppercase tracking-wide text-body">
              <Calculator className="h-3 w-3 text-primary-600" aria-hidden="true" />
              dari kalkulator
            </span>
          </div>

          {/* Garis dimensi luar */}
          <div
            className="mb-1.5 flex items-center gap-2 font-mono text-[11px] text-muted"
            aria-hidden="true"
          >
            <span>◄</span>
            <span className="h-px flex-1 bg-dark/30" />
            <span className="rounded-sm border border-line bg-white px-1.5 py-0.5 text-dark">
              {formatQty(contoh.dimensions.p)} m
            </span>
            <span className="h-px flex-1 bg-dark/30" />
            <span>►</span>
          </div>

          <div className="rotate-[0.3deg]">
            <div className="shadow-[0_1px_0_#E5E7EB,0_8px_0_-2px_#EFECE6]">
              <Nota result={contoh} compact />
            </div>
          </div>

          <p className="mt-4 text-xs text-muted">
            Angka di atas keluar dari rumus yang sama dengan kalkulator di bawah.
          </p>
        </div>
      </div>
    </section>
  );
}
