import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useStore } from '@/services/store';
import {
  formatBidang,
  formatDimensi,
  formatQty,
  formatRp,
  formatTanggalCetak,
  nomorSeri,
} from '@/utils/format';
import type { CalculationResult } from '@/types';

type Props = {
  result: CalculationResult;
  budgetMax?: number | null;
  onClose: () => void;
};

/**
 * Ringkasan layar penuh untuk ditunjukkan ke pemilik toko: kontras tinggi,
 * huruf besar, angka monospace. Esc menutup, fokus awal di tombol Tutup.
 */
export default function ShopkeeperView({ result, budgetMax, onClose }: Props) {
  const store = useStore();
  const tutupRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sebelumnya = document.activeElement as HTMLElement | null;
    tutupRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    }
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      sebelumnya?.focus?.();
    };
  }, [onClose]);

  const sisa = budgetMax != null ? budgetMax - result.total : null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-pemilik"
      className="no-print fixed inset-0 z-[60] overflow-y-auto bg-white text-black"
    >
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-4 border-black pb-4">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest">
              {store.name} · ringkasan pemilik toko
            </p>
            <h2 id="judul-pemilik" className="mt-1 text-3xl font-bold sm:text-4xl">
              {result.job_label}
            </h2>
            <p className="mt-1 font-mono text-sm font-bold">
              {formatDimensi(result)} · Paket {result.tier}
            </p>
            {formatBidang(result).map((b) => (
              <p key={b} className="font-mono text-sm">
                - {b}
              </p>
            ))}
          </div>
          <button
            ref={tutupRef}
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[52px] items-center gap-2 rounded-lg border-2 border-black bg-white px-4 py-2 text-base font-bold text-black hover:bg-black hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
            Tutup
          </button>
        </div>

        <table className="mt-6 w-full border-collapse text-left">
          <caption className="sr-only">Daftar material dan jumlah</caption>
          <thead>
            <tr className="border-b-4 border-black text-sm font-bold uppercase">
              <th scope="col" className="py-2 pr-2">Material</th>
              <th scope="col" className="py-2 pr-2 text-right">Jumlah</th>
              <th scope="col" className="py-2 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {result.materials.map((m) => (
              <tr key={m.material_id} className="border-b-2 border-black align-top">
                <td className="py-3 pr-2 text-lg font-bold sm:text-xl">
                  {m.name}
                  <span className="mt-0.5 block font-mono text-xs font-normal">
                    {formatRp(m.unit_price)} / {m.unit}
                  </span>
                </td>
                <td className="whitespace-nowrap py-3 pr-2 text-right font-mono text-xl font-bold tabular-nums sm:text-2xl">
                  {formatQty(m.quantity)} {m.unit}
                </td>
                <td className="whitespace-nowrap py-3 text-right font-mono text-lg font-bold tabular-nums sm:text-xl">
                  {formatRp(m.subtotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-4 border-black p-4">
          <span className="text-xl font-bold sm:text-2xl">Total estimasi</span>
          <span className="font-mono text-4xl font-bold tabular-nums sm:text-5xl">
            {formatRp(result.total)}
          </span>
        </div>

        {sisa !== null && budgetMax != null && (
          <p
            className={`mt-3 font-mono text-base font-bold ${
              sisa >= 0 ? 'text-black' : 'text-[#B91C1C]'
            }`}
          >
            {sisa >= 0
              ? `Budget ${formatRp(budgetMax)} · Sisa ${formatRp(sisa)}`
              : `Melebihi budget ${formatRp(budgetMax)} sebesar ${formatRp(Math.abs(sisa))}`}
          </p>
        )}

        <p className="mt-6 font-mono text-xs font-bold">
          Harga simulasi, konfirmasi ke toko. No. {nomorSeri(result)} · Dicetak{' '}
          {formatTanggalCetak()}
        </p>
      </div>
    </div>,
    document.body
  );
}
