import { ArrowRight, Hammer, MessageCircle, Ruler } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import RegMarks from '@/components/RegMarks';

const steps: { no: string; title: string; desc: string; Icon: LucideIcon }[] = [
  {
    no: '01',
    title: 'Pilih Pekerjaan',
    desc: 'Keramik lantai, pengecatan dinding, atau pasangan bata.',
    Icon: Hammer,
  },
  {
    no: '02',
    title: 'Masukkan Ukuran',
    desc: 'Isi panjang, lebar, dan tinggi dalam meter. Ada contoh cepat juga.',
    Icon: Ruler,
  },
  {
    no: '03',
    title: 'Kirim ke Toko',
    desc: 'Daftar belanja dan total estimasi siap dikirim lewat WhatsApp.',
    Icon: MessageCircle,
  },
];

/** Lembar instruksi proyek: kartu kertas dengan pita isolasi, nomor outline, panah putus-putus. */
export default function HowItWorks() {
  return (
    <section className="no-print py-16 md:py-24" aria-labelledby="cara-kerja">
      <div className="relative mx-auto max-w-6xl px-4 md:px-6">
        <RegMarks />
        <p className="font-mono text-xs uppercase tracking-widest text-muted">
          SECTION 01 — CARA KERJA
        </p>
        <h2 id="cara-kerja" className="mt-2 text-2xl font-bold md:text-3xl">
          Tiga langkah, selesai.
        </h2>

        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((s, i) => (
            <li
              key={s.no}
              className="relative rounded-lg border border-line bg-white p-6 shadow-[0_2px_0_#E7E3DA]"
            >
              {/* pita isolasi kertas */}
              <span
                aria-hidden="true"
                className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 border-x border-dashed border-[#B9A77E]/50 bg-[#EFE3C2]/80"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-2 select-none font-mono text-6xl font-bold leading-none text-transparent [-webkit-text-stroke:1.5px_rgba(31,41,55,0.35)]"
              >
                {s.no}
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-background">
                <s.Icon className="h-5 w-5 text-primary-600" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 max-w-xs text-sm text-muted">{s.desc}</p>

              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-8 top-1/2 hidden w-8 -translate-y-1/2 items-center md:flex"
                >
                  <span className="h-px flex-1 border-t border-dashed border-dark/45" />
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-dark/55" />
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
