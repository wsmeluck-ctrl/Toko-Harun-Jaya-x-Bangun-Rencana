import { Calculator, MessageCircle, MousePointerClick } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const steps: { no: string; title: string; desc: string; Icon: LucideIcon }[] = [
  {
    no: '01',
    title: 'Pilih Pekerjaan',
    desc: 'Keramik lantai, pengecatan dinding, atau pasangan bata.',
    Icon: MousePointerClick,
  },
  {
    no: '02',
    title: 'Masukkan Ukuran',
    desc: 'Isi panjang, lebar, dan tinggi dalam meter. Ada contoh cepat juga.',
    Icon: Calculator,
  },
  {
    no: '03',
    title: 'Kirim ke Toko',
    desc: 'Daftar belanja dan total estimasi siap dikirim lewat WhatsApp.',
    Icon: MessageCircle,
  },
];

export default function HowItWorks() {
  return (
    <section className="no-print py-16 md:py-24" aria-labelledby="cara-kerja">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">Cara kerja</p>
        <h2 id="cara-kerja" className="mt-2 text-2xl font-bold md:text-3xl">
          Tiga langkah, selesai.
        </h2>

        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((s) => (
            <li
              key={s.no}
              className="relative overflow-hidden rounded-lg border border-line bg-white p-6"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1 select-none font-mono text-6xl font-bold text-orange-500/20"
              >
                {s.no}
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-background">
                <s.Icon className="h-5 w-5 text-primary-600" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 max-w-xs text-sm text-muted">{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
