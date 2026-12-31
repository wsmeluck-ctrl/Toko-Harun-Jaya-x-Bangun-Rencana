import { useMemo, useState } from 'react';
import { Check, Wallet } from 'lucide-react';
import {
  formatInputBudget,
  parseInputBudget,
  rekomendasiBudget,
} from '@/calculations/budget';
import { tierLabel } from '@/data/hargaTier';
import { formatQty, formatRp } from '@/utils/format';
import type { BudgetPriority, BudgetRecommendation } from '@/types';

type Props = {
  onApply: (rec: BudgetRecommendation) => void;
};

const PILIHAN_PRIORITAS: { value: BudgetPriority; label: string }[] = [
  { value: 'semua', label: 'Semua pekerjaan' },
  { value: 'keramik_lantai', label: 'Keramik lantai' },
  { value: 'pengecatan', label: 'Pengecatan dinding' },
  { value: 'pasangan_bata', label: 'Pasangan bata' },
];

/** Mode Budget-First: cari paket preset × tier yang muat di budget. */
export default function BudgetMode({ onApply }: Props) {
  const [teksBudget, setTeksBudget] = useState('');
  const [prioritas, setPrioritas] = useState<BudgetPriority>('semua');
  const budget = parseInputBudget(teksBudget);

  const hasil = useMemo(
    () => rekomendasiBudget(budget, prioritas),
    [budget, prioritas]
  );

  return (
    <section
      className="rounded-lg border border-line bg-white p-5 sm:p-6"
      aria-labelledby="judul-budget"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-background">
          <Wallet className="h-5 w-5 text-primary-600" aria-hidden="true" />
        </span>
        <div>
          <h3 id="judul-budget" className="text-lg font-semibold">
            Sesuaikan dengan budget
          </h3>
          <p className="text-sm text-muted">
            Masukkan budget maksimal. Kalkulator memilih paket contoh yang totalnya masih muat.
            Semua angka tetap dihitung JavaScript, bukan AI.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="budget-max" className="block text-sm font-medium text-dark">
            Budget maksimal (Rp)
          </label>
          <div className="relative mt-1">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-muted"
            >
              Rp
            </span>
            <input
              id="budget-max"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="500.000"
              value={formatInputBudget(teksBudget)}
              onChange={(e) => setTeksBudget(e.target.value.replace(/\D/g, ''))}
              aria-describedby="budget-help"
              className="min-h-[44px] w-full rounded-lg border border-line bg-white py-2 pl-10 pr-3 font-mono tabular-nums text-dark focus-visible:border-primary"
            />
          </div>
          <p id="budget-help" className="mt-1 text-xs text-muted">
            Contoh: ketik 500000 → Rp 500.000.
          </p>
        </div>

        <div>
          <label htmlFor="budget-prioritas" className="block text-sm font-medium text-dark">
            Prioritas pekerjaan
          </label>
          <select
            id="budget-prioritas"
            value={prioritas}
            onChange={(e) => setPrioritas(e.target.value as BudgetPriority)}
            className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-2 py-2 text-sm text-dark"
          >
            {PILIHAN_PRIORITAS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5" aria-live="polite">
        {budget === 0 ? (
          <p className="rounded-lg border border-dashed border-line bg-background p-4 text-sm text-body">
            Isi budget dulu untuk melihat paket yang muat.
          </p>
        ) : hasil.length === 0 ? (
          <div className="rounded-lg border border-dashed border-line bg-background p-4 text-sm">
            <p className="font-medium text-dark">
              Belum ada paket yang muat dengan budget {formatRp(budget)}.
            </p>
            <p className="mt-1 text-body">
              Paket terkecil yang tersedia mulai {formatRp(180000)}. Naikkan budget atau pilih
              prioritas lain.
            </p>
          </div>
        ) : (
          <>
            <p className="text-xs text-muted" role="status">
              {hasil.length} paket muat untuk budget {formatRp(budget)}.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {hasil.map((rec) => (
                <article
                  key={`${rec.preset.id}-${rec.tier}`}
                  className="flex flex-col rounded-lg border border-line bg-white p-4"
                  aria-label={`Paket ${rec.preset.label} ${tierLabel[rec.tier]}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-dark">
                      {rec.preset.label}
                    </h4>
                    <span className="rounded-lg border border-line px-2 py-0.5 text-[11px] font-medium text-body">
                      Paket {tierLabel[rec.tier]}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-muted">
                    {rec.result.job_label} · {formatQty(rec.result.dimensions.p)} ×{' '}
                    {formatQty(rec.result.dimensions.l)} m
                    {rec.result.dimensions.t
                      ? ` · t ${formatQty(rec.result.dimensions.t)} m`
                      : ''}
                  </p>

                  <ul className="mt-3 space-y-1 text-xs text-body">
                    {rec.result.materials.map((m) => (
                      <li key={m.material_id} className="flex items-baseline justify-between gap-2">
                        <span className="min-w-0 truncate">{m.name}</span>
                        <span className="shrink-0 font-mono tabular-nums text-dark">
                          {formatQty(m.quantity)} {m.unit}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-3 flex items-end justify-between gap-2 border-t border-dashed border-line pt-3">
                    <span className="text-xs text-muted">Total estimasi</span>
                    <span className="font-mono text-lg font-bold tabular-nums text-dark">
                      {formatRp(rec.result.total)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-body" role="status">
                    Sisa budget: {formatRp(rec.sisa)}
                  </p>

                  <button
                    type="button"
                    onClick={() => onApply(rec)}
                    className="mt-3 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-dark hover:border-dark active:border-b-2 active:border-dark"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Terapkan paket ini
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      <p className="mt-4 text-xs text-muted">
        Paket memakai dimensi contoh: Kamar Mandi 2×2, Cat Kamar 3×4, Dinding 3×4. Harga simulasi.
        Ukuran bisa diubah setelah paket diterapkan.
      </p>
    </section>
  );
}
