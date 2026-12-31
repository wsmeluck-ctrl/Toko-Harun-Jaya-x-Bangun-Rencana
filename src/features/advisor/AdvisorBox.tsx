import { useState } from 'react';
import type { FormEvent } from 'react';
import { LoaderCircle, MessageSquareText, Send, TriangleAlert } from 'lucide-react';
import { useToast } from '@/components/ToastProvider';
import {
  BATAS_MAKS_BUKAAN,
  BATAS_MAKS_M,
  TINGGI_DEFAULT,
  needsTinggi,
} from '@/features/calculator/validation';
import type { JobType, WizardDims } from '@/types';

type AdvisorJob = JobType | 'unknown';

type SaranArea = { p: number; l: number; t: number | null };

type Saran = {
  job_type: AdvisorJob;
  areas: SaranArea[];
  cutout: { pintu: number; jendela: number };
  confidence: number;
  needs_more_info: boolean;
  missing_fields: string[];
  rekomendasi: string[];
};

type Props = {
  onApply: (jobType: JobType, saran: WizardDims) => void;
};

const JOBS: JobType[] = ['keramik_lantai', 'pengecatan', 'pasangan_bata'];
const PESAN_SIBUK = 'Advisor sedang sibuk. Silakan isi form manual.';

const REKOMENDASI_MATERIAL: Record<JobType, string[]> = {
  keramik_lantai: ['Keramik', 'Semen perekat', 'Nat', 'Amplas', 'Kuas'],
  pengecatan: ['Cat', 'Roller', 'Kuas', 'Amplas', 'Plamir'],
  pasangan_bata: ['Bata merah', 'Semen', 'Pasir', 'Kawat bendrat', 'Bekisting'],
};

/** Parser lokal sederhana bila API tidak tersedia. */
function parseLokal(teks: string): { job: JobType; p: number | null; l: number | null; t: number | null } | null {
  const low = teks.toLowerCase();
  let job: JobType | null = null;
  if (/keramik|ubin|lantai/.test(low)) job = 'keramik_lantai';
  else if (/cat|mengecat|pengecatan/.test(low)) job = 'pengecatan';
  else if (/bata|tembok|dinding baru|pasangan/.test(low)) job = 'pasangan_bata';
  if (!job) return null;
  const m = teks.match(/(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)/i);
  const p = m ? Number(m[1].replace(',', '.')) : null;
  const l = m ? Number(m[2].replace(',', '.')) : null;
  const tm = teks.match(/tinggi\s*(\d+(?:[.,]\d+)?)/i);
  const t = tm ? Number(tm[1].replace(',', '.')) : null;
  if (p === null && l === null && t === null) return null;
  return { job, p: p && p > 0 ? p : null, l: l && l > 0 ? l : null, t: t && t > 0 ? t : null };
}

/** Validasi ulang jawaban server sebelum dipakai di form. */
function bersihkanSaran(data: unknown): Saran | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  const job: AdvisorJob | null =
    d.job_type === 'unknown'
      ? 'unknown'
      : JOBS.includes(d.job_type as JobType)
        ? (d.job_type as JobType)
        : null;
  if (!job) return null;

  // Dukung bentuk baru (areas + cutout) dan bentuk lama (dimensions + pintu/jendela).
  let areasRaw: unknown = d.areas;
  if (!Array.isArray(areasRaw) && d.dimensions && typeof d.dimensions === 'object') {
    const dim = d.dimensions as Record<string, unknown>;
    areasRaw = [{ p: dim.panjang, l: dim.lebar, t: dim.tinggi }];
  }
  if (!Array.isArray(areasRaw) || areasRaw.length === 0) return null;

  const angka = (v: unknown): number | null =>
    typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= BATAS_MAKS_M ? v : null;
  const bukaan = (v: unknown): number =>
    typeof v === 'number' && Number.isFinite(v) && v >= 0
      ? Math.min(BATAS_MAKS_BUKAAN, Math.floor(v))
      : 0;

  const areas: SaranArea[] = [];
  for (const a of areasRaw.slice(0, 4)) {
    if (!a || typeof a !== 'object') return null;
    const o = a as Record<string, unknown>;
    const p = angka(o.p);
    const l = angka(o.l);
    if (p === null || l === null) return null;
    const tRaw = o.t;
    const t =
      tRaw === null || tRaw === undefined
        ? null
        : typeof tRaw === 'number' && Number.isFinite(tRaw) && tRaw > 0 && tRaw <= BATAS_MAKS_M
          ? tRaw
          : null;
    areas.push({ p, l, t });
  }

  let cutoutRaw = d.cutout;
  if (!cutoutRaw || typeof cutoutRaw !== 'object') {
    cutoutRaw = { pintu: d.pintu, jendela: d.jendela };
  }
  const co = cutoutRaw as Record<string, unknown>;

  const missing = Array.isArray(d.missing_fields)
    ? d.missing_fields.filter((x): x is string => typeof x === 'string').slice(0, 8)
    : [];

  const rekomendasiRaw = Array.isArray(d.rekomendasi) ? d.rekomendasi : [];
  const rekomendasi = rekomendasiRaw
    .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
    .map((x) => x.trim())
    .slice(0, 6);

  return {
    job_type: job,
    areas,
    cutout: { pintu: bukaan(co.pintu), jendela: bukaan(co.jendela) },
    confidence:
      typeof d.confidence === 'number' && Number.isFinite(d.confidence)
        ? Math.min(1, Math.max(0, d.confidence))
        : 0,
    needs_more_info: d.needs_more_info === true,
    missing_fields: missing,
    rekomendasi,
  };
}

/**
 * Kotak AI advisor (opsional). AI hanya membaca cerita dan mengisi form.
 * Hitungan tetap dikerjakan kalkulator (engine.ts). Bila API gagal, form manual tetap jalan.
 */
export default function AdvisorBox({ onApply }: Props) {
  const notify = useToast();
  const [teks, setTeks] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [balasan, setBalasan] = useState('');
  const [pesanError, setPesanError] = useState('');
  const [rekomendasi, setRekomendasi] = useState<string[]>([]);

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const isi = teks.trim();
    if (isi.length < 5 || status === 'loading') return;

    setStatus('loading');
    setBalasan('');
    setPesanError('');
    setRekomendasi([]);

    const controller = new AbortController();
    // Server membatasi Gemini 5 detik; klien menunggu sedikit lebih lama agar jawaban error server terbaca.
    const timer = window.setTimeout(() => controller.abort(), 7000);

    try {
      const res = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: isi }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`http_${res.status}`);

      const saran = bersihkanSaran(await res.json());
      if (!saran) throw new Error('bad_response');

      const job = saran.job_type === 'unknown' ? null : saran.job_type;
      setStatus('ok');
      setRekomendasi(saran.rekomendasi.length ? saran.rekomendasi : (job ? REKOMENDASI_MATERIAL[job] : []));
      const first = saran.areas[0];
      const panjang = first ? first.p : null;
      const lebar = first ? first.l : null;
      const tinggi = first ? first.t : null;

      if (job && (panjang !== null || lebar !== null)) {
        const butuhT = needsTinggi(job);
        const wizardAreas = saran.areas.map((a, i) => ({
          id: `bidang-${i + 1}`,
          label: `Bidang ${i + 1}`,
          p: a.p,
          l: a.l,
          t: butuhT ? (a.t ?? TINGGI_DEFAULT) : null,
        }));
        onApply(job, {
          p: panjang,
          l: lebar,
          t: butuhT ? (tinggi ?? TINGGI_DEFAULT) : null,
          pintu: butuhT ? saran.cutout.pintu : null,
          jendela: butuhT ? saran.cutout.jendela : null,
          areas: wizardAreas,
        });
        if (panjang !== null && lebar !== null) {
          setBalasan(
            saran.needs_more_info && saran.missing_fields.length > 0
              ? `Form sudah diisi. Periksa lagi: ${saran.missing_fields.join(', ')}.`
              : 'Form sudah diisi dan disorot. Periksa ukurannya, lalu klik Hitung.'
          );
        } else {
          setBalasan(
            `Form diisi sebagian. Masih kurang: ${
              saran.missing_fields.join(', ') || 'panjang atau lebar'
            }.`
          );
        }
      } else {
        setBalasan(
          saran.missing_fields.length > 0
            ? `Ukuran belum lengkap. Sebutkan: ${saran.missing_fields.join(', ')}. Atau isi form manual di bawah.`
            : 'Ukuran belum lengkap. Lengkapi lewat tombol cepat atau form di bawah.'
        );
      }
    } catch {
      // Coba parser lokal agar tidak selalu tampil "advisor sibuk".
      const lokal = parseLokal(isi);
      if (lokal) {
        const job = lokal.job;
        const butuhT = needsTinggi(job);
        const p = lokal.p;
        const l = lokal.l;
        const t = butuhT ? (lokal.t ?? TINGGI_DEFAULT) : null;
        if (p !== null || l !== null) {
          const wizardAreas = p !== null && l !== null ? [{ id: 'bidang-1', label: 'Bidang 1', p, l, t }] : undefined;
          onApply(job, {
            p,
            l,
            t,
            pintu: butuhT ? 0 : null,
            jendela: butuhT ? 0 : null,
            ...(wizardAreas ? { areas: wizardAreas } : {}),
          });
        }
        setStatus('ok');
        setRekomendasi(REKOMENDASI_MATERIAL[job]);
        setBalasan(
          'Form diisi dari cerita (tanpa AI). Periksa ukurannya, lalu klik Hitung.'
        );
        return;
      }
      setStatus('error');
      setPesanError(PESAN_SIBUK);
      notify(PESAN_SIBUK);
    } finally {
      window.clearTimeout(timer);
    }
  }

  return (
    <div className="rounded-lg border border-line bg-white p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-background">
          <MessageSquareText className="h-4 w-4 text-primary-600" aria-hidden="true" />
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
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg border border-dark bg-white px-4 py-2.5 text-sm font-semibold text-dark hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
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
        {status === 'ok' && rekomendasi.length > 0 && (
          <div className="mt-3 rounded-lg border border-line bg-white p-3">
            <p className="text-xs font-semibold text-dark">Rekomendasi bahan pendukung</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {rekomendasi.map((r) => (
                <span
                  key={r}
                  className="inline-flex min-h-[32px] items-center rounded-full border border-line bg-background px-3 py-1 text-xs font-medium text-body"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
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
