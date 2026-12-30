import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, Calculator, LoaderCircle, TriangleAlert } from 'lucide-react';
import {
  TINGGI_DEFAULT,
  dimLabel,
  needsTinggi,
  validateDims,
} from '@/features/calculator/validation';
import type { DimErrors, DimField, RawDims } from '@/features/calculator/validation';
import type { JobType, WizardState } from '@/types';

type CalcDims = { p: number; l: number; t?: number };

type Props = {
  jobType: JobType;
  dimensions: WizardState['dimensions'];
  onBack: () => void;
  onSubmit: (dims: CalcDims) => void;
};

const jobTitle: Record<JobType, string> = {
  keramik_lantai: 'Keramik Lantai',
  pengecatan: 'Pengecatan Dinding',
  pasangan_bata: 'Pasangan Bata',
};

function keTeks(n: number | null): string {
  return n === null ? '' : String(n);
}

export default function DimensionForm({ jobType, dimensions, onBack, onSubmit }: Props) {
  const butuhTinggi = needsTinggi(jobType);
  const [raw, setRaw] = useState<RawDims>(() => ({
    p: keTeks(dimensions.p),
    l: keTeks(dimensions.l),
    t: butuhTinggi ? keTeks(dimensions.t ?? TINGGI_DEFAULT) : '',
  }));
  const [errors, setErrors] = useState<DimErrors>({});
  const [proses, setProses] = useState(false);

  // Isi ulang form saat dimensi berubah dari luar (preset, saran AI, restore).
  useEffect(() => {
    setRaw({
      p: keTeks(dimensions.p),
      l: keTeks(dimensions.l),
      t: butuhTinggi ? keTeks(dimensions.t ?? TINGGI_DEFAULT) : '',
    });
    setErrors({});
  }, [dimensions, butuhTinggi]);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { errors: errs, dims } = validateDims(jobType, raw);
    setErrors(errs);
    if (!dims) return;
    setProses(true);
    window.setTimeout(() => {
      onSubmit(dims);
      setProses(false);
    }, 150);
  }

  const fields: { field: DimField; helper: string }[] = [
    {
      field: 'p',
      helper: jobType === 'keramik_lantai' ? 'Sisi panjang lantai.' : 'Sisi panjang dinding.',
    },
    {
      field: 'l',
      helper:
        jobType === 'keramik_lantai'
          ? 'Sisi lebar lantai.'
          : 'Lebar ruangan. Dicatat di nota.',
    },
    ...(butuhTinggi
      ? [{ field: 't' as DimField, helper: 'Tinggi dinding. Standar 2,5 m.' }]
      : []),
  ];

  return (
    <form onSubmit={submit} noValidate className="rounded-lg border border-line bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold">{jobTitle[jobType]}</h3>
          <p className="text-sm text-muted">Semua ukuran dalam meter.</p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-body hover:text-dark"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Ganti pekerjaan
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map(({ field, helper }) => (
          <div key={field}>
            <label htmlFor={`dim-${field}`} className="block text-sm font-medium text-dark">
              {dimLabel(jobType, field)}
            </label>
            <div className="relative mt-1">
              <input
                id={`dim-${field}`}
                name={field}
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                max="200"
                placeholder="0"
                value={raw[field]}
                onChange={(e) => {
                  const value = e.target.value;
                  setRaw((r) => ({ ...r, [field]: value }));
                  if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
                }}
                aria-invalid={errors[field] ? true : undefined}
                aria-describedby={
                  errors[field] ? `dim-${field}-error` : `dim-${field}-help`
                }
                className={`w-full rounded-lg border bg-white px-3 py-2 pr-9 font-mono tabular-nums text-dark focus-visible:border-primary ${
                  errors[field] ? 'border-error' : 'border-line'
                }`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-sm text-muted"
              >
                m
              </span>
            </div>
            {errors[field] ? (
              <p
                id={`dim-${field}-error`}
                className="mt-1 flex items-start gap-1 text-sm text-error"
              >
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {errors[field]}
              </p>
            ) : (
              <p id={`dim-${field}-help`} className="mt-1 text-xs text-muted">
                {helper}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={proses}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-dark hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {proses ? (
            <LoaderCircle
              className="h-4 w-4 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          ) : (
            <Calculator className="h-4 w-4" aria-hidden="true" />
          )}
          {proses ? 'Menghitung...' : 'Hitung'}
        </button>
        <p className="text-xs text-muted">Hasil berupa estimasi, bukan harga final.</p>
      </div>
    </form>
  );
}
