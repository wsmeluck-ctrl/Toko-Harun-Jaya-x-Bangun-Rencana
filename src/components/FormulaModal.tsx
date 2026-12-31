import { Copy, X } from 'lucide-react';
import Modal from '@/components/Modal';
import { useToast } from '@/components/ToastProvider';
import { formulas } from '@/formulas/registry';
import type { FormulaInput } from '@/formulas/registry';
import { salinTeks } from '@/utils/clipboard';
import {
  formatDimensi,
  formatLuasEfektif,
  formatQty,
  formatRp,
} from '@/utils/format';
import type { CalculationResult } from '@/types';

type Props = {
  open: boolean;
  result: CalculationResult;
  onClose: () => void;
};

const TITLE_ID = 'formula-modal-title';

/** Modal asumsi: langkah hitung lengkap dalam font monospace, bisa disalin. */
export default function FormulaModal({ open, result, onClose }: Props) {
  const notify = useToast();
  const b = result.breakdown;
  const t = result.dimensions.t ?? 2.5;

  const input: FormulaInput = {
    p: result.dimensions.p,
    l: result.dimensions.l,
    t,
    pintu: b.pintu,
    jendela: b.jendela,
    luas: b.efektif,
    waste: result.waste,
  };

  const luasLines: string[] =
    b.kind === 'lantai'
      ? [`luas = p × l = ${formatQty(result.dimensions.p)} × ${formatQty(result.dimensions.l)} = ${formatQty(b.luas)} m²`]
      : [
          `keliling = 2 × (${formatQty(result.dimensions.p)} + ${formatQty(result.dimensions.l)}) = ${formatQty(b.keliling ?? 0)} m`,
          `luas 4 sisi = ${formatQty(b.keliling ?? 0)} × ${formatQty(t)} = ${formatQty(b.luas)} m²`,
          ...(b.pintu > 0 ? [`potongan pintu = ${b.pintu} × 1,8 = ${formatQty(b.potongan_pintu)} m²`] : []),
          ...(b.jendela > 0 ? [`potongan jendela = ${b.jendela} × 1,2 = ${formatQty(b.potongan_jendela)} m²`] : []),
          `luas efektif = ${formatQty(b.efektif)} m²`,
        ];

  const potongan = formatLuasEfektif(result);

  function teksLengkap(): string {
    const lines: string[] = [];
    lines.push(`Asumsi & langkah hitung — ${result.job_label} (paket ${result.tier})`);
    lines.push(formatDimensi(result));
    if (potongan) lines.push(potongan);
    lines.push(...luasLines);
    for (const m of result.materials) {
      const f = formulas.find(
        (x) => x.job_type === result.job_type && x.material_id === m.material_id
      );
      lines.push('');
      lines.push(m.name);
      if (f) lines.push(...f.steps(input));
      lines.push(`harga satuan = ${formatRp(m.unit_price)} / ${m.unit}`);
      lines.push(`subtotal = ${formatQty(m.quantity)} × ${formatRp(m.unit_price)} = ${formatRp(m.subtotal)}`);
      lines.push(`asumsi: ${m.assumptions.join('; ')}`);
      lines.push(`status: ${m.validation_status} — belum divalidasi tukang`);
    }
    lines.push('');
    lines.push(`Total estimasi = ${formatRp(result.total)}`);
    lines.push('Harga simulasi. Konfirmasi ke Toko Harun Jaya.');
    return lines.join('\n');
  }

  async function salin() {
    const ok = await salinTeks(teksLengkap());
    notify(
      ok
        ? 'Langkah hitung disalin.'
        : 'Gagal menyalin. Salin manual dari kotak rumus.'
    );
  }

  return (
    <Modal open={open} onClose={onClose} titleId={TITLE_ID}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 id={TITLE_ID} className="text-lg font-semibold">
            Asumsi &amp; langkah hitung
          </h3>
          <p className="mt-1 text-sm text-muted">
            {result.job_label} · paket {result.tier}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line text-body hover:border-dark hover:text-dark"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-2 font-mono text-xs text-body">{formatDimensi(result)}</p>

      <div className="mt-3 rounded-lg border border-line bg-background p-3 font-mono text-xs leading-relaxed text-body">
        {luasLines.map((line, i) => (
          <p key={i} className="break-words">
            {line}
          </p>
        ))}

        {result.materials.map((m) => {
          const f = formulas.find(
            (x) => x.job_type === result.job_type && x.material_id === m.material_id
          );
          return (
            <div key={m.material_id} className="mt-3 border-t border-dashed border-line pt-3">
              <p className="font-semibold text-dark">{m.name}</p>
              {f && f.steps(input).map((line, i) => <p key={i} className="break-words">{line}</p>)}
              <p>harga satuan = {formatRp(m.unit_price)} / {m.unit}</p>
              <p>subtotal = {formatRp(m.subtotal)}</p>
              <p className="text-muted">asumsi: {m.assumptions.join('; ')}</p>
              <p className="text-muted">status: {m.validation_status} — belum divalidasi tukang</p>
            </div>
          );
        })}

        <p className="mt-3 border-t border-line pt-2 font-semibold text-dark">
          Total = {formatRp(result.total)}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">
          Status rumus:{' '}
          <span className="font-mono text-body">draft — belum divalidasi tukang</span>
        </p>
        <button
          type="button"
          onClick={salin}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-dark hover:border-dark"
        >
          <Copy className="h-4 w-4" aria-hidden="true" />
          Salin langkah
        </button>
      </div>
    </Modal>
  );
}
