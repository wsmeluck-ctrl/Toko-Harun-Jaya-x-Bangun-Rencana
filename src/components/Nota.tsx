import { ChevronDown, Info } from 'lucide-react';
import { store } from '@/data/store';
import { formulas } from '@/formulas/registry';
import { formatDimensi, formatQty, formatRp, luasHitung } from '@/utils/format';
import type { CalculationResult, MaterialResult } from '@/types';

type Props = {
  result: CalculationResult;
  mode?: 'awam' | 'tukang';
  compact?: boolean;
};

function expressionFor(result: CalculationResult, m: MaterialResult): string | null {
  const f = formulas.find(
    (x) => x.job_type === result.job_type && x.material_id === m.material_id
  );
  return f?.expression ?? null;
}

/**
 * Nota estimasi. Dipakai di hero (compact) dan di hasil kalkulator (lengkap).
 * Class "nota" dipakai oleh print stylesheet.
 */
export default function Nota({ result, mode = 'awam', compact = false }: Props) {
  const isLantai = result.job_type === 'keramik_lantai';
  const pad = compact ? 'p-4 md:p-5' : 'p-6';

  return (
    <article
      className={`nota rounded-lg border border-line bg-white ${pad}`}
      aria-label={`Nota estimasi ${result.job_label}`}
    >
      <header className="flex items-start justify-between gap-3 border-b border-dashed border-line pb-3">
        <div>
          <p
            className={`font-heading font-bold uppercase tracking-wide text-dark ${
              compact ? 'text-sm' : 'text-base'
            }`}
          >
            {store.name}
          </p>
          <p className={`text-muted ${compact ? 'text-[11px]' : 'text-xs'}`}>{store.address}</p>
        </div>
        <span
          className={`shrink-0 rounded-lg border border-line px-2 py-0.5 font-mono uppercase tracking-wide text-muted ${
            compact ? 'text-[10px]' : 'text-[11px]'
          }`}
        >
          Estimasi
        </span>
      </header>

      <div className={`grid gap-0.5 ${compact ? 'mt-3 text-xs' : 'mt-4 text-sm'}`}>
        <p className="font-semibold text-dark">{result.job_label}</p>
        <p className="font-mono tabular-nums text-body">{formatDimensi(result)}</p>
        <p className="tabular-nums text-muted">
          {isLantai
            ? `Luas lantai: ${formatQty(result.area)} m²`
            : `Luas dinding: ${formatQty(luasHitung(result))} m²`}
        </p>
      </div>

      <div className={`overflow-x-auto ${compact ? 'mt-3' : 'mt-4'}`}>
        <table className="w-full text-left">
          <thead>
            <tr
              className={`border-b border-line uppercase tracking-wide text-muted ${
                compact ? 'text-[10px]' : 'text-[11px]'
              }`}
            >
              <th scope="col" className="py-1.5 pr-2 font-medium">
                Material
              </th>
              <th scope="col" className="py-1.5 pr-2 text-right font-medium">
                Jumlah
              </th>
              {!compact && (
                <th scope="col" className="hidden py-1.5 pr-2 text-right font-medium sm:table-cell">
                  Harga satuan
                </th>
              )}
              <th scope="col" className="py-1.5 text-right font-medium">
                Subtotal
              </th>
            </tr>
          </thead>
          <tbody className={compact ? 'text-xs' : 'text-sm'}>
            {result.materials.map((m) => (
              <tr key={m.material_id} className="border-b border-dashed border-line align-top">
                <td className="py-2 pr-2">
                  <span className="block font-medium text-dark">{m.name}</span>
                  {compact && (
                    <span className="block text-[11px] tabular-nums text-muted">
                      {formatRp(m.unit_price)} / {m.unit}
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap py-2 pr-2 text-right font-mono tabular-nums text-dark">
                  {formatQty(m.quantity)}{' '}
                  <span className="text-muted">{m.unit}</span>
                </td>
                {!compact && (
                  <td className="hidden whitespace-nowrap py-2 pr-2 text-right font-mono tabular-nums text-muted sm:table-cell">
                    {formatRp(m.unit_price)} / {m.unit}
                  </td>
                )}
                <td className="whitespace-nowrap py-2 text-right font-mono tabular-nums text-dark">
                  {formatRp(m.subtotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        className={`flex items-center justify-between gap-3 border-l-4 border-primary bg-orange-50 px-3 py-2.5 ${
          compact ? 'mt-3' : 'mt-4'
        }`}
      >
        <span className={`font-semibold text-dark ${compact ? 'text-xs' : 'text-sm'}`}>
          Total estimasi
        </span>
        <span
          className={`font-mono font-bold tabular-nums text-dark ${
            compact ? 'text-base' : 'text-lg'
          }`}
        >
          {formatRp(result.total)}
        </span>
      </div>

      {!compact && mode === 'awam' && (
        <details className="group mt-4 text-sm">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-lg py-1 font-medium text-body hover:text-dark [&::-webkit-details-marker]:hidden">
            <Info className="h-4 w-4" aria-hidden="true" />
            Lihat asumsi
            <ChevronDown
              className="h-4 w-4 transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <ul className="mt-2 space-y-1.5 text-xs text-muted">
            {result.materials.map((m) => (
              <li key={m.material_id}>
                <span className="font-medium text-body">{m.name}:</span>{' '}
                {m.assumptions.join('; ')}
              </li>
            ))}
          </ul>
        </details>
      )}

      {!compact && mode === 'tukang' && (
        <div className="mt-4 rounded-lg border border-line bg-background p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            Mode tukang — rumus, asumsi, status validasi
          </p>
          <ul className="mt-2 space-y-2.5 text-xs">
            {result.materials.map((m) => (
              <li key={m.material_id}>
                <p className="font-medium text-dark">{m.name}</p>
                <p className="font-mono tabular-nums text-body">
                  {expressionFor(result, m) ?? '—'} → {formatQty(m.quantity)} {m.unit}
                </p>
                <p className="text-muted">Asumsi: {m.assumptions.join('; ')}</p>
                <p className="text-muted">
                  Status validasi:{' '}
                  <span className="font-mono text-body">{m.validation_status}</span>
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-muted">
            p = panjang, l = lebar, t = tinggi (meter). Hasil dibulatkan ke atas, kecuali pasir
            ke 0,5 m³ terdekat.
          </p>
        </div>
      )}

      {!compact && (
        <p className="mt-4 border-t border-dashed border-line pt-3 text-[11px] text-muted">
          Harga masih simulasi. Harga dan ketersediaan dikonfirmasi via WhatsApp.
        </p>
      )}
    </article>
  );
}
