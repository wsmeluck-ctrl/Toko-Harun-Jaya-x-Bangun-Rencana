import { ArrowRight, Calculator, HardHat, MapPin } from 'lucide-react';
import Nota from '@/components/Nota';
import { calculate } from '@/calculations/engine';

/** Contoh hasil: dinding 3×4 m, tinggi 2,5 m — dihitung oleh engine yang sama. */
const contoh = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 });

export default function Hero() {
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
            Dinding 3×4 butuh berapa bata?{' '}
            <span className="text-primary-600">Hitung di sini</span>, kirim ke Toko Harun Jaya
            via WhatsApp.
          </h1>

          <p className="mt-4 max-w-lg text-base text-muted md:text-lg">
            Pilih jenis pekerjaan, masukkan ukuran, dapatkan estimasi material dan biaya. Daftar
            belanja siap dikirim ke WhatsApp toko.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#kalkulator"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-dark hover:bg-orange-400"
            >
              Mulai Hitung
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#katalog"
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-5 py-3 font-semibold text-dark hover:border-dark"
            >
              Lihat Katalog
            </a>
          </div>

          <p className="mt-6 flex items-center gap-2 text-sm text-muted">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
            Dibuat untuk Toko Harun Jaya, Jatinom — Klaten
          </p>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="font-mono text-xs uppercase tracking-wide text-muted">
              Contoh hasil — dinding 3×4 m
            </p>
            <span className="hidden items-center gap-1 text-xs text-muted sm:inline-flex">
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              dari kalkulator
            </span>
          </div>
          <Nota result={contoh} compact />
          <p className="mt-3 text-xs text-muted">
            Angka di atas keluar dari rumus yang sama dengan kalkulator di bawah.
          </p>
        </div>
      </div>
    </section>
  );
}
