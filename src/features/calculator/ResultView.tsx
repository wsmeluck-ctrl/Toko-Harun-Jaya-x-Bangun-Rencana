import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCheck,
  Copy,
  MessageCircle,
  Printer,
  RotateCcw,
} from 'lucide-react';
import Nota from '@/components/Nota';
import { buatTautanWA, formatDaftarTeks, formatPesanWA } from '@/utils/format';
import type { CalculationResult } from '@/types';

type Props = {
  result: CalculationResult;
  mode: 'awam' | 'tukang';
  onToggleMode: () => void;
  onBack: () => void;
  onReset: () => void;
};

function segCls(active: boolean): string {
  return active
    ? 'rounded-lg bg-dark px-3 py-1.5 text-sm font-semibold text-white'
    : 'rounded-lg px-3 py-1.5 text-sm font-medium text-body hover:text-dark';
}

export default function ResultView({ result, mode, onToggleMode, onBack, onReset }: Props) {
  const pesan = formatPesanWA(result);
  const tautan = buatTautanWA(pesan);
  const [salinan, setSalinan] = useState<'idle' | 'ok' | 'gagal'>('idle');
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    []
  );

  async function salin() {
    const teks = formatDaftarTeks(result);
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(teks);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = teks;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    setSalinan(ok ? 'ok' : 'gagal');
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSalinan('idle'), 2000);
  }

  return (
    <div>
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-body hover:text-dark"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Ubah ukuran
        </button>

        <div
          role="group"
          aria-label="Pilihan bahasa hasil"
          className="inline-flex rounded-lg border border-line bg-white p-1"
        >
          <button
            type="button"
            aria-pressed={mode === 'awam'}
            onClick={() => mode !== 'awam' && onToggleMode()}
            className={segCls(mode === 'awam')}
          >
            Bahasa Awam
          </button>
          <button
            type="button"
            aria-pressed={mode === 'tukang'}
            onClick={() => mode !== 'tukang' && onToggleMode()}
            className={segCls(mode === 'tukang')}
          >
            Mode Tukang
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Nota result={result} mode={mode} />
        </div>

        <div className="no-print space-y-4 lg:col-span-2">
          <div>
            <p className="font-mono text-xs uppercase tracking-wide text-muted">
              Pratinjau pesan WhatsApp
            </p>
            <div className="mt-2 rounded-lg border border-line bg-[#ECE5DD] p-3">
              <div className="ml-auto max-w-[95%] rounded-lg bg-[#DCF8C6] px-3 py-2 text-sm text-dark shadow-sm">
                <p className="whitespace-pre-line break-words">{pesan}</p>
                <span className="mt-1 flex items-center justify-end gap-1 font-mono text-[10px] text-muted">
                  draf
                  <CheckCheck className="h-3 w-3" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <a
              href={tautan}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#1da851] bg-wa px-4 py-3 font-semibold text-dark hover:brightness-95"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              Kirim ke WhatsApp
            </a>

            <button
              type="button"
              onClick={salin}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-3 font-semibold text-dark hover:border-dark"
            >
              {salinan === 'ok' ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              {salinan === 'ok'
                ? 'Tersalin'
                : salinan === 'gagal'
                  ? 'Gagal menyalin'
                  : 'Salin Daftar'}
            </button>
            <span role="status" className="sr-only">
              {salinan === 'ok'
                ? 'Daftar belanja disalin ke clipboard.'
                : salinan === 'gagal'
                  ? 'Gagal menyalin. Salin manual dari pratinjau.'
                  : ''}
            </span>

            <button
              type="button"
              onClick={() => window.print()}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-3 font-semibold text-dark hover:border-dark"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Cetak Nota
            </button>

            <div className="pt-1">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 rounded-lg px-1 py-1 text-sm font-medium text-body underline underline-offset-4 hover:text-dark"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Hitung Ulang
              </button>
            </div>
          </div>
        </div>
      </div>

      <p className="no-print mt-4 text-xs text-muted">
        Tombol WhatsApp membuka chat dengan pesan yang sudah terisi. Anda tetap bisa mengubah
        pesan sebelum mengirim.
      </p>
    </div>
  );
}
