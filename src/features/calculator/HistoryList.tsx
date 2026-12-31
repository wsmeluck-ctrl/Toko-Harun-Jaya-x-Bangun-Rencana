import { RotateCcw } from 'lucide-react';
import { tierLabel } from '@/data/hargaTier';
import { formatQty, formatRp } from '@/utils/format';
import type { HistoryEntry, JobType } from '@/types';

type Props = {
  items: HistoryEntry[];
  onRestore: (entry: HistoryEntry) => void;
};

const jobLabel: Record<JobType, string> = {
  keramik_lantai: 'Keramik Lantai',
  pengecatan: 'Pengecatan Dinding',
  pasangan_bata: 'Pasangan Bata',
};

function ringkas(e: HistoryEntry): string {
  const { p, l, t, pintu, jendela } = e.dims;
  const parts: string[] = [];
  if (e.jobType === 'keramik_lantai') {
    parts.push(`Lantai ${formatQty(p)} × ${formatQty(l)} m`);
  } else {
    parts.push(`${formatQty(p)} × ${formatQty(l)} m · t ${formatQty(t ?? 2.5)} m`);
    if (pintu) parts.push(`${pintu} pintu`);
    if (jendela) parts.push(`${jendela} jendela`);
  }
  parts.push(`Paket ${tierLabel[e.tier]}`);
  return parts.join(' · ');
}

/** Daftar 5 kalkulasi terakhir dari localStorage. Klik untuk memulihkan hasil. */
export default function HistoryList({ items, onRestore }: Props) {
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="judul-riwayat">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="judul-riwayat" className="text-sm font-semibold text-dark">
          Riwayat terakhir
        </h3>
        <p className="text-xs text-muted">Maksimal 5 hitungan, tersimpan di perangkat ini.</p>
      </div>
      <ul className="mt-3 grid gap-1 md:grid-cols-2">
        {items.map((e, i) => (
          <li
            key={e.id}
            className={`relative transition-transform hover:z-10 hover:rotate-0 motion-reduce:transition-none ${
              i % 2 === 0 ? '-rotate-[0.6deg]' : 'rotate-[0.6deg]'
            }`}
          >
            <button
              type="button"
              onClick={() => onRestore(e)}
              aria-label={`Pulihkan ${jobLabel[e.jobType]}, ${ringkas(e)}, total ${formatRp(e.total)}`}
              className="flex min-h-[44px] w-full flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-white px-3 py-2 text-left shadow-[0_2px_0_#E7E3DA] hover:border-primary focus-visible:border-primary"
            >
              <span className="min-w-0">
                <span className="block text-sm font-medium text-dark">{jobLabel[e.jobType]}</span>
                <span className="block font-mono text-xs text-muted">{ringkas(e)}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 font-mono text-sm font-semibold tabular-nums text-dark">
                {formatRp(e.total)}
                <RotateCcw className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
