import { Check } from 'lucide-react';
import { compareTiers } from '@/calculations/engine';
import { formatRp } from '@/utils/format';
import type { CalcDims, JobType, Tier, VarianBata } from '@/types';

type Props = {
  jobType: JobType;
  dims: CalcDims;
  activeTier: Tier;
  waste?: number;
  varian?: VarianBata;
  onPickTier: (tier: Tier) => void;
};

const deskripsi: Record<Tier, string> = {
  hemat: 'Harga satuan paling rendah.',
  standar: 'Pilihan umum di toko.',
  premium: 'Harga satuan paling tinggi.',
};

/** Perbandingan 3 paket harga: Hemat | Standar | Premium. Kartu Standar disorot. */
export default function ComparisonTiers({ jobType, dims, activeTier, waste, varian, onPickTier }: Props) {
  const tiers = compareTiers(jobType, dims, waste, varian);

  return (
    <section className="no-print" aria-labelledby="judul-perbandingan">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-wide text-muted">
            Perbandingan harga
          </p>
          <h3 id="judul-perbandingan" className="mt-1 text-base font-semibold text-dark">
            Pilih paket harga
          </h3>
        </div>
        <p className="text-xs text-muted">Jumlah material sama. Yang berbeda harga satuan.</p>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {tiers.map((t) => {
          const aktif = t.tier === activeTier;
          const populer = t.tier === 'standar';
          const border = populer ? 'border-primary' : 'border-line';

          return (
            <article
              key={t.tier}
              aria-label={`Paket ${t.label}`}
              className={`flex flex-col rounded-lg border bg-white p-4 ${border} ${
                aktif ? 'ring-1 ring-primary ring-offset-1' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-dark">{t.label}</h4>
                {populer && (
                  <span className="rounded-lg border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-dark">
                    Paling populer
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-muted">{deskripsi[t.tier]}</p>
              <p className="mt-3 font-mono text-lg font-bold tabular-nums text-dark">
                {formatRp(t.total)}
              </p>

              <button
                type="button"
                onClick={() => onPickTier(t.tier)}
                disabled={aktif}
                aria-pressed={aktif}
                className={`mt-4 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold ${
                  aktif
                    ? 'cursor-default border-primary bg-orange-50 text-dark'
                    : 'border-line bg-white text-dark hover:border-dark'
                }`}
              >
                {aktif && <Check className="h-4 w-4" aria-hidden="true" />}
                {aktif ? 'Paket aktif' : `Pilih paket ${t.label.toLowerCase()}`}
              </button>
            </article>
          );
        })}
      </div>

      <p className="mt-2 text-xs text-muted">
        Harga simulasi per tier. Harga final dikonfirmasi lewat WhatsApp.
      </p>
    </section>
  );
}
