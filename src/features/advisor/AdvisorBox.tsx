import { useState } from 'react';
import type { FormEvent } from 'react';
import { LoaderCircle, Send, Sparkles, TriangleAlert } from 'lucide-react';
import {
  BATAS_MAKS_M,
  TINGGI_DEFAULT,
  needsTinggi,
} from '@/features/calculator/validation';
import type { JobType } from '@/types';

type Saran = {
  job_type: JobType | null;
  p: number | null;
  l: number | null;
  t: number | null;
  balasan: string;
};

type Props = {
  onApply: (jobType: JobType, dims: { p: number; l: number; t?: number }) => void;
};

const JOBS: JobType[] = ['keramik_lantai', 'pengecatan', 'pasangan_bata'];

function angkaValid(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= BATAS_MAKS_M ? v : null;
}

function bersihkanSaran(data: unknown): Saran {
  const d = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>;
  const job = JOBS.includes(d.job_type as JobType) ? (d.job_type as JobType) : null;
  return {
    job_type: job,
    p: angkaValid(d.p),
    l: angkaValid(d.l),
    t: angkaValid(d.t),
    balasan: typeof d.balasan === 'string' ? d.balasan.slice(0, 400) : '',
  };
}

/**
 * Kotak AI advisor (opsional). AI hanya membaca cerita dan mengisi form.
 * Hitungan tetap dikerjakan kalkulator (engine.ts). Bila API gagal, form manual tetap jalan.
 */
export default function AdvisorBox({ onApply }: Props) {
  const [teks, setTeks] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [balasan, setBalasan] = useState('');
  const [pesanError, setPesanError] = useState('');

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const isi = teks.trim();
    if (isi.length < 5 || status === 'loading') return;

    setStatus('loading');
    setBalasan('');
    setPesanError('');

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: isi }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`http_${res.status}`);

      const saran = bersihkanSaran(await res.json());
      setStatus('ok');

      if (saran.job_type && saran.p !== null && saran.l !== null) {
        const dims = needsTinggi(saran.job_type)
          ? { p: saran.p, l: saran.l, t: saran.t ?? TINGGI_DEFAULT }
          : { p: saran.p, l: saran.l };
        onApply(saran.job_type, dims);
        setBalasan(
          (saran.balasan ? `${saran.balasan} ` : '') +
            'Form sudah diisi. Periksa ukurannya, lalu klik Hitung.'
        );
      } else {
        setBalasan(
          saran.balasan ||
            'Ukuran belum lengkap. Lengkapi lewat tombol cepat atau form di bawah.'
        );
      }
    } catch (err) {
      setStatus('error');
      const timeout = err instanceof DOMException && err.name === 'AbortError';
      setPesanError(
        timeout
          ? 'Asisten AI tidak menjawab dalam 15 detik. Pakai tombol cepat atau form manual di bawah.'
          : 'Asisten AI sedang tidak tersedia. Pakai tombol cepat atau form manual di bawah.'
      );
    } finally {
      window.clearTimeout(timer);
    }
  }

  return (
    <div className="rounded-lg border border-line bg-white p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-background">
          <Sparkles className="h-4 w-4 text-primary-600" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-base font-semibold">Ceritakan rencanamu (opsional)</h3>
          <p className="mt-1 text-sm text-muted">
            Contoh: &ldquo;Mau cat kamar 3x4, tinggi 3 meter.&rdquo; AI hanya membaca cerita dan
            mengisi form. Hitungan tetap dilakukan kalkulator.
          </p>
        </div>
      </div>

      <form onSubmit={kirim} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="cerita-renovasi" className="sr-only">
            Ceritakan rencana renovasi
          </label>
          <textarea
            id="cerita-renovasi"
            rows={2}
            maxLength={500}
            value={teks}
            onChange={(e) => setTeks(e.target.value)}
            placeholder='Contoh: "Mau pasang keramik lantai kamar mandi 2x2 meter."'
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-dark focus-visible:border-primary"
          />
        </div>
        <button
          type="submit"
          disabled={status === 'loading' || teks.trim().length < 5}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-dark bg-white px-4 py-2.5 text-sm font-semibold text-dark hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === 'loading' ? (
            <LoaderCircle
              className="h-4 w-4 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          {status === 'loading' ? 'Membaca...' : 'Baca cerita'}
        </button>
      </form>

      <div role="status" aria-live="polite">
        {status === 'ok' && balasan && (
          <p className="mt-3 rounded-lg border border-line bg-background px-3 py-2 text-sm text-body">
            {balasan}
          </p>
        )}
        {status === 'error' && (
          <p className="mt-3 flex items-start gap-2 rounded-lg border border-error/30 bg-red-50 px-3 py-2 text-sm text-error">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {pesanError}
          </p>
        )}
      </div>
    </div>
  );
}
