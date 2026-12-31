import { ArrowLeft, MessageCircle } from 'lucide-react';
import TransparencyPanel, { AlurKerjaSvg, LANGKAH_FLOW } from '@/components/TransparencyPanel';
import { useStore } from '@/services/store';

type AlurGuideProps = {
  onBackToCalculator?: () => void;
};

const CONTOH_EKSTRAKSI_AI = {
  job_type: 'pengecatan',
  dims: { p: 4, l: 5, t: 2.5 },
  tier: 'standar',
  catatan: 'AI hanya membaca niat & angka; tidak menghitung qty/harga.',
};

export default function AlurGuide({ onBackToCalculator }: AlurGuideProps) {
  const store = useStore();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-white p-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            Panduan alur lengkap
          </p>
          <h1 className="mt-1 text-2xl font-bold text-dark">
            Bagaimana {store.name} menghitung kebutuhan material
          </h1>
          <p className="mt-1 text-sm text-body">
            Penjelasan menyeluruh dari cerita pelanggan, ekstraksi AI, rumus JS, visual SVG,
            sampai konfirmasi WhatsApp.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {onBackToCalculator && (
            <button
              type="button"
              onClick={onBackToCalculator}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-sm font-medium text-dark"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Kalkulator
            </button>
          )}
          <a
            href={`https://wa.me/${store.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Chat Toko
          </a>
        </div>
      </header>

      <section className="rounded-lg border border-line bg-white p-5">
        <h2 className="text-base font-bold text-dark">Ringkasan 5 Tahap Alur</h2>
        <div className="mt-4 overflow-x-auto">
          <div className="min-w-[640px]">
            <AlurKerjaSvg />
          </div>
        </div>
        <ol className="mt-4 grid gap-2 sm:grid-cols-5">
          {LANGKAH_FLOW.map((l) => (
            <li key={l.no} className="rounded-lg border border-line bg-background p-2.5">
              <p className="font-mono text-[10px] text-muted">{l.no}</p>
              <p className="text-xs font-semibold text-dark">{l.judul}</p>
              <p className="mt-0.5 text-[11px] text-body">{l.isi}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-lg border border-line bg-white p-5">
        <h2 className="text-base font-bold text-dark">
          Batas peran: Output AI vs Kalkulator
        </h2>
        <p className="mt-1 text-sm text-body">
          AI hanya mengisi struktur niat dan ukuran; jumlah material, tier harga, dan total
          dihitung deterministik di JavaScript.
        </p>
        <pre className="mt-3 overflow-x-auto rounded-lg border border-line bg-background p-3 font-mono text-xs text-dark">
          {JSON.stringify(CONTOH_EKSTRAKSI_AI, null, 2)}
        </pre>
      </section>

      <TransparencyPanel />

      <section className="rounded-lg border border-line bg-white p-5 text-sm text-body">
        <h2 className="text-base font-bold text-dark">
          Konfirmasi akhir di {store.name}
        </h2>
        <p className="mt-1">
          {store.address} · Jam buka {store.hours ?? '08.00–17.00 WIB'} · Harga, stok, dan
          ongkir tetap dikonfirmasi lewat WhatsApp.
        </p>
      </section>
    </div>
  );
}