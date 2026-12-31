import { useEffect, useState } from 'react';
import { Info, Link2, QrCode, Share2 } from 'lucide-react';
import FormulaModal from '@/components/FormulaModal';
import Glossary from '@/components/Glossary';
import { useStore } from '@/services/store';
import { formulas } from '@/formulas/registry';
import {
  formatBidang,
  formatDimensi,
  formatLuasEfektif,
  formatQty,
  formatRp,
  formatTanggalCetak,
  luasHitung,
  nomorSeri,
} from '@/utils/format';
import type { CalculationResult, MaterialResult } from '@/types';
import type { OrderInfo } from '@/utils/format';

type Props = {
  result: CalculationResult;
  mode?: 'awam' | 'tukang';
  compact?: boolean;
  /** Bila diisi (dan tidak compact), toggle Bahasa Awam | Mode Tukang tampil di header nota. */
  onToggleMode?: () => void;
  onCopyLink?: () => void;
  onShare?: () => void;
  onOpenQr?: () => void;
  orderInfo?: OrderInfo;
  onOrderInfoChange?: (info: OrderInfo) => void;
};

function expressionFor(result: CalculationResult, m: MaterialResult): string | null {
  const f = formulas.find(
    (x) => x.job_type === result.job_type && x.material_id === m.material_id
  );
  return f?.expression ?? null;
}

function segCls(active: boolean): string {
  return active
    ? 'inline-flex min-h-[44px] items-center rounded-lg bg-dark px-3 py-2 text-xs font-semibold text-white sm:text-sm'
    : 'inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-xs font-medium text-body hover:text-dark sm:text-sm';
}

function aksiCls(): string {
  return 'inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-xs font-medium text-dark hover:border-dark active:border-b-2 active:border-dark';
}

/**
 * Nota estimasi sebagai struk fisik: tepi perforasi zigzag (CSS .nota), stempel
 * miring ESTIMASI, garis putus-putus, leader dots, dan footer nomor seri.
 * Dipakai di hero (compact) dan di hasil kalkulator (lengkap).
 */
export default function Nota({
  result,
  mode = 'awam',
  compact = false,
  onToggleMode,
  onCopyLink,
  onShare,
  onOpenQr,
  orderInfo,
  onOrderInfoChange,
}: Props) {
  const [order, setOrder] = useState<OrderInfo>(orderInfo ?? {});
  useEffect(() => {
    if (orderInfo) setOrder(orderInfo);
  }, [orderInfo]);
  function updateOrder(patch: Partial<OrderInfo>) {
    const next = { ...order, ...patch };
    setOrder(next);
    onOrderInfoChange?.(next);
  }
  const isLantai = result.job_type === 'keramik_lantai';
  const pad = compact ? 'p-4 md:p-5' : 'p-6';
  const potongan = formatLuasEfektif(result);
  const showToggle = !compact && typeof onToggleMode === 'function';
  const showAksi = !compact && (onCopyLink || onShare || onOpenQr);
  const store = useStore();
  const [asumsiBuka, setAsumsiBuka] = useState(false);

  return (
    <article
      className={`nota border-x border-line bg-white ${pad}`}
      aria-label={`Nota estimasi ${result.job_label}`}
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-line pb-3">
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

        {showToggle ? (
          <div
            role="group"
            aria-label="Pilihan bahasa hasil"
            className="no-print inline-flex shrink-0 rounded-lg border border-line bg-white p-1"
          >
            <button
              type="button"
              aria-pressed={mode === 'awam'}
              onClick={() => mode !== 'awam' && onToggleMode?.()}
              className={segCls(mode === 'awam')}
            >
              Bahasa Awam
            </button>
            <button
              type="button"
              aria-pressed={mode === 'tukang'}
              onClick={() => mode !== 'tukang' && onToggleMode?.()}
              className={segCls(mode === 'tukang')}
            >
              Mode Tukang
            </button>
          </div>
        ) : (
          <span
            className={`shrink-0 rounded-lg border border-line px-2 py-0.5 font-mono uppercase tracking-wide text-muted ${
              compact ? 'text-[10px]' : 'text-[11px]'
            }`}
          >
            Estimasi
          </span>
        )}
      </header>

      {showAksi && (
        <div className="no-print mt-3 flex flex-wrap items-center gap-2">
          {onCopyLink && (
            <button type="button" onClick={onCopyLink} className={aksiCls()}>
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              Salin Tautan
            </button>
          )}
          {onShare && (
            <button type="button" onClick={onShare} className={aksiCls()}>
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              Bagikan
            </button>
          )}
          {onOpenQr && (
            <button type="button" onClick={onOpenQr} className={aksiCls()}>
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
              QR
            </button>
          )}
        </div>
      )}

      <div className={`grid gap-0.5 ${compact ? 'mt-3 text-xs' : 'mt-4 text-sm'}`}>
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-dark">{result.job_label}</p>
          {!compact && (
            <span className="rounded-lg border border-line px-2 py-0.5 text-[10px] font-medium text-body">
              Paket {result.tier}
            </span>
          )}
        </div>
        <p className="font-mono tabular-nums text-body">{formatDimensi(result)}</p>
        {formatBidang(result).map((baris) => (
          <p key={baris} className="font-mono text-xs tabular-nums text-body">
            {`- ${baris}`}
          </p>
        ))}
        <p className="tabular-nums text-muted">
          {isLantai
            ? `Luas lantai: ${formatQty(result.area)} m²`
            : `Luas dinding efektif: ${formatQty(luasHitung(result))} m²`}
        </p>
        {potongan && <p className="font-mono text-xs tabular-nums text-body">{potongan}</p>}
      </div>

      <div
        className={`pointer-events-none flex justify-end ${compact ? 'mt-2' : 'mt-3'}`}
        aria-hidden="true"
      >
        <span
          className={`-rotate-6 select-none border-2 border-primary font-mono font-bold uppercase tracking-[0.2em] text-primary-600 opacity-75 ${
            compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-xs'
          }`}
        >
          ESTIMASI
        </span>
      </div>

      {compact ? (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-line text-[10px] uppercase tracking-wide text-muted">
                <th scope="col" className="py-1.5 pr-2 font-medium">
                  Material
                </th>
                <th scope="col" className="py-1.5 pr-2 text-right font-medium">
                  Jumlah
                </th>
                <th scope="col" className="py-1.5 text-right font-medium">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {result.materials.map((m) => (
                <tr key={m.material_id} className="border-b border-dashed border-line align-top">
                  <td className="py-2 pr-2">
                    <span className="block font-medium text-dark">{m.name}</span>
                    <span className="block text-[11px] tabular-nums text-muted">
                      {formatRp(m.unit_price)} / {m.unit}
                    </span>
                  </td>
                  <td className="whitespace-nowrap py-2 pr-2 text-right font-mono tabular-nums text-dark">
                    {formatQty(m.quantity)} <span className="text-muted">{m.unit}</span>
                  </td>
                  <td className="whitespace-nowrap py-2 text-right font-mono tabular-nums text-dark">
                    {formatRp(m.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Struk: leader dots antara nama material dan subtotal, garis putus-putus antar item. */
        <ul className="mt-3 divide-y divide-dashed divide-line">
          {result.materials.map((m) => (
            <li key={m.material_id} className="py-2.5">
              <div className="flex items-end gap-2">
                <span className="min-w-0 text-sm font-medium leading-snug text-dark">
                  {m.name}
                </span>
                <span
                  aria-hidden="true"
                  className="mb-1 min-w-[16px] flex-1 border-b border-dotted border-[#9CA3AF]"
                />
                <span className="shrink-0 whitespace-nowrap font-mono text-sm font-semibold tabular-nums text-dark">
                  {formatRp(m.subtotal)}
                </span>
              </div>
              <p className="mt-1 font-mono text-[11px] tabular-nums text-muted">
                {formatQty(m.quantity)} {m.unit} × {formatRp(m.unit_price)} / {m.unit}
              </p>
            </li>
          ))}
        </ul>
      )}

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
        <div className="no-print mt-4">
          <button
            type="button"
            onClick={() => setAsumsiBuka(true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg py-1 font-medium text-body hover:text-dark"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
            Lihat asumsi
          </button>
        </div>
      )}

      {!compact && mode === 'tukang' && (
        <div className="mt-4 rounded-lg border border-line bg-background p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
              Mode tukang — rumus, koefisien, asumsi
            </p>
            <span className="rounded-lg border border-orange-200 bg-orange-50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-dark">
              draft
            </span>
          </div>
          <p className="mt-2 font-mono text-[11px] text-muted">
            {isLantai
              ? 'luas = p × l (luas lantai)'
              : 'luas = luas dinding efektif (4 sisi − pintu − jendela)'}
          </p>
          <ul className="mt-2 space-y-2.5 text-xs">
            {result.materials.map((m) => (
              <li key={m.material_id}>
                <p className="font-medium text-dark">{m.name}</p>
                <p className="font-mono tabular-nums text-body">
                  {expressionFor(result, m) ?? '—'}
                </p>
                <p className="font-mono tabular-nums text-body">
                  = {formatQty(m.quantity)} {m.unit} × {formatRp(m.unit_price)} ={' '}
                  {formatRp(m.subtotal)}
                </p>
                <p className="font-mono text-muted">Asumsi: {m.assumptions.join('; ')}</p>
                <p className="font-mono text-muted">Status validasi: {m.validation_status}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 font-mono text-[11px] text-muted">
            p = panjang, l = lebar, t = tinggi (meter). 1 pintu = 1,8 m², 1 jendela = 1,2 m².{' '}
            <Glossary istilah="waste">Waste</Glossary> dipakai {formatQty(result.waste * 100)}%.
            Hasil dibulatkan ke atas, kecuali pasir ke 0,5 <Glossary istilah="kubik">m³</Glossary>{' '}
            terdekat.
          </p>
        </div>
      )}

      {!compact && onOrderInfoChange && (
        <div className="no-print mt-4 space-y-2 rounded-lg border border-line bg-background p-3">
          <p className="text-xs font-semibold text-muted">Data pemesan (opsional)</p>
          <input
            type="text"
            value={order.nama ?? ''}
            onChange={(e) => updateOrder({ nama: e.target.value })}
            placeholder="Nama pemesan"
            className="min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm text-dark"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => updateOrder({ pengiriman: 'ambil' })}
              className={`inline-flex min-h-[40px] flex-1 items-center justify-center rounded-lg border px-3 py-2 text-xs font-semibold ${
                (order.pengiriman ?? 'ambil') === 'ambil'
                  ? 'border-dark bg-dark text-white'
                  : 'border-line bg-white text-dark'
              }`}
            >
              Ambil sendiri
            </button>
            <button
              type="button"
              onClick={() => updateOrder({ pengiriman: 'antar' })}
              className={`inline-flex min-h-[40px] flex-1 items-center justify-center rounded-lg border px-3 py-2 text-xs font-semibold ${
                order.pengiriman === 'antar'
                  ? 'border-dark bg-dark text-white'
                  : 'border-line bg-white text-dark'
              }`}
            >
              Minta diantar
            </button>
          </div>
          {order.pengiriman === 'antar' && (
            <input
              type="text"
              value={order.alamat ?? ''}
              onChange={(e) => updateOrder({ alamat: e.target.value })}
              placeholder="Alamat kirim (opsional)"
              className="min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm text-dark"
            />
          )}
        </div>
      )}

      {!compact && (
        <p className="mt-4 border-t border-dashed border-line pt-3 text-[11px] text-muted">
          Harga dan ketersediaan dikonfirmasi via WhatsApp.
        </p>
      )}

      {!compact && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-dashed border-line pt-2.5 font-mono text-[10px] uppercase tracking-wide text-muted">
          <span>Dicetak {formatTanggalCetak()}</span>
          <span>No. {nomorSeri(result)} · Rev A · Hal 1/1</span>
        </div>
      )}

      {!compact && (
        <FormulaModal open={asumsiBuka} result={result} onClose={() => setAsumsiBuka(false)} />
      )}
    </article>
  );
}
