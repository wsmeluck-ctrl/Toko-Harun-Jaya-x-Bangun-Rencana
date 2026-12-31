import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowLeft,
  Calculator,
  ChevronDown,
  LoaderCircle,
  Plus,
  Trash2,
  TriangleAlert,
} from 'lucide-react';
import {
  MAKS_BIDANG,
  TINGGI_DEFAULT,
  dimLabel,
  needsTinggi,
  validateAreas,
} from '@/features/calculator/validation';
import MeasuringGuide from '@/features/calculator/MeasuringGuide';
import UnitConverter from '@/features/calculator/UnitConverter';
import type { AreaErrors, RawArea } from '@/features/calculator/validation';
import type { CalcDims, JobType, WizardArea, WizardState } from '@/types';

type Props = {
  jobType: JobType;
  dimensions: WizardState['dimensions'];
  /** Naikkan angkanya untuk menyorot input (mis. setelah AI mengisi form). */
  highlight?: number;
  onBack: () => void;
  onSubmit: (dims: CalcDims) => void;
};

const jobTitle: Record<JobType, string> = {
  keramik_lantai: 'Keramik Lantai',
  pengecatan: 'Pengecatan Dinding',
  pasangan_bata: 'Pasangan Bata',
};

function keTeks(n: number | null | undefined): string {
  return n === null || n === undefined ? '' : String(n);
}

function areaDari(dimensions: WizardState['dimensions'], butuhTinggi: boolean): RawArea[] {
  const list: WizardArea[] =
    dimensions.areas && dimensions.areas.length > 0
      ? dimensions.areas
      : [
          {
            id: 'bidang-1',
            label: 'Bidang 1',
            p: dimensions.p,
            l: dimensions.l,
            t: dimensions.t,
          },
        ];
  return list.map((a, i) => ({
    id: a.id || `bidang-${i + 1}`,
    label: a.label || `Bidang ${i + 1}`,
    p: keTeks(a.p),
    l: keTeks(a.l),
    t: butuhTinggi ? keTeks(a.t ?? TINGGI_DEFAULT) : '',
  }));
}

export default function DimensionForm({
  jobType,
  dimensions,
  highlight = 0,
  onBack,
  onSubmit,
}: Props) {
  const butuhTinggi = needsTinggi(jobType);
  const [areas, setAreas] = useState<RawArea[]>(() => areaDari(dimensions, butuhTinggi));
  const [pintu, setPintu] = useState<string>(keTeks(dimensions.pintu ?? 0));
  const [jendela, setJendela] = useState<string>(keTeks(dimensions.jendela ?? 0));
  const [errors, setErrors] = useState<AreaErrors>({});
  const [proses, setProses] = useState(false);
  const [bukaBukaan, setBukaBukaan] = useState(
    () => (dimensions.pintu ?? 0) > 0 || (dimensions.jendela ?? 0) > 0
  );
  const [opsiBuka, setOpsiBuka] = useState(
    () => (dimensions.areas?.length ?? 0) > 1 || (dimensions.pintu ?? 0) > 0 || (dimensions.jendela ?? 0) > 0
  );
  const [sorot, setSorot] = useState(false);
  const urutan = useRef(areas.length + 1);

  // Isi ulang form saat dimensi berubah dari luar (preset, saran AI, restore).
  useEffect(() => {
    setAreas(areaDari(dimensions, butuhTinggi));
    setPintu(keTeks(dimensions.pintu ?? 0));
    setJendela(keTeks(dimensions.jendela ?? 0));
    setErrors({});
    setBukaBukaan((dimensions.pintu ?? 0) > 0 || (dimensions.jendela ?? 0) > 0);
    setOpsiBuka((dimensions.areas?.length ?? 0) > 1 || (dimensions.pintu ?? 0) > 0 || (dimensions.jendela ?? 0) > 0);
  }, [dimensions, butuhTinggi]);

  // Sorot input sebentar setelah diisi otomatis oleh advisor.
  useEffect(() => {
    if (!highlight) return;
    setSorot(true);
    const t = window.setTimeout(() => setSorot(false), 1800);
    return () => window.clearTimeout(t);
  }, [highlight]);

  function ubahBidang(id: string, field: 'label' | 'p' | 'l' | 't', value: string) {
    setAreas((list) => list.map((a) => (a.id === id ? { ...a, [field]: value } : a)));
    if (field !== 'label') {
      const key = `${id}-${field}`;
      if (errors[key]) setErrors((er) => ({ ...er, [key]: '' }));
    }
  }

  function tambahBidang() {
    if (areas.length >= MAKS_BIDANG) return;
    const n = urutan.current++;
    setAreas((list) => [
      ...list,
      {
        id: `bidang-${Date.now()}-${n}`,
        label: `Bidang ${list.length + 1}`,
        p: '',
        l: '',
        t: butuhTinggi ? String(TINGGI_DEFAULT) : '',
      },
    ]);
  }

  function hapusBidang(id: string) {
    if (areas.length <= 1) return;
    setAreas((list) => list.filter((a) => a.id !== id));
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { errors: errs, dims } = validateAreas(jobType, areas, pintu, jendela);
    setErrors(errs);
    if (!dims) return;
    setProses(true);
    window.setTimeout(() => {
      onSubmit(dims);
      setProses(false);
    }, 150);
  }

  const kelasInput = (key: string): string => {
    const garis = sorot
      ? 'border-b-2 border-solid border-primary'
      : errors[key]
        ? 'border-b-2 border-solid border-error'
        : 'border-b border-dashed border-dark/60';
    return `min-h-[44px] w-full rounded-none border-0 bg-transparent px-1 py-2 pr-12 font-mono tabular-nums text-dark focus-visible:border-b-2 focus-visible:border-solid focus-visible:border-primary ${garis}`;
  };

  const labelDari = (field: 'p' | 'l' | 't') => dimLabel(jobType, field);
  const helperDari = (field: 'p' | 'l' | 't'): string => {
    if (field === 't') return 'Standar 2,5 m.';
    if (jobType === 'keramik_lantai') return field === 'p' ? 'Sisi panjang lantai.' : 'Sisi lebar lantai.';
    return field === 'p'
      ? 'Sisi panjang ruangan.'
      : 'Sisi lebar ruangan. Luas dinding dihitung 4 sisi.';
  };

  const errorText = (key: string) =>
    errors[key] ? (
      <p id={`err-${key}`} className="mt-1 flex items-start gap-1 text-sm text-error">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        {errors[key]}
      </p>
    ) : null;

  return (
    <form onSubmit={submit} noValidate className="rounded-lg border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold">{jobTitle[jobType]}</h3>
          <p className="text-sm text-muted">
            Semua ukuran dalam meter. Bisa 1–{MAKS_BIDANG} bidang ruangan.
            {butuhTinggi ? ' Luas dinding 4 sisi = 2 × (panjang + lebar) × tinggi.' : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-body hover:text-dark"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Ganti pekerjaan
        </button>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <UnitConverter />
        <MeasuringGuide />
      </div>

      <div className="mt-5 space-y-4">
        {areas.map((a, idx) => {
          const nama = a.label.trim() || `Bidang ${idx + 1}`;
          return (
            <fieldset key={a.id} className="rounded-lg border border-line bg-background p-3 sm:p-4">
              <legend className="sr-only">{`${nama} (bidang ${idx + 1})`}</legend>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div className="min-w-[180px] flex-1">
                  <label htmlFor={`label-${a.id}`} className="block text-xs font-medium text-muted">
                    Nama bidang {idx + 1}
                  </label>
                  <input
                    id={`label-${a.id}`}
                    type="text"
                    maxLength={24}
                    value={a.label}
                    onChange={(e) => ubahBidang(a.id, 'label', e.target.value)}
                    placeholder={`Bidang ${idx + 1}`}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-2 text-sm text-dark"
                  />
                </div>
                {areas.length > 1 && (
                  <button
                    type="button"
                    onClick={() => hapusBidang(a.id)}
                    aria-label={`Hapus ${nama}`}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-line bg-white px-3 py-2 text-xs font-medium text-error hover:border-error active:border-b-2"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Hapus bidang
                  </button>
                )}
              </div>

              <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(['p', 'l', ...(butuhTinggi ? (['t'] as const) : [])] as ('p' | 'l' | 't')[]).map(
                  (field) => {
                    const key = `${a.id}-${field}`;
                    return (
                      <div key={key}>
                        <label htmlFor={`dim-${key}`} className="block text-sm font-medium text-dark">
                          {labelDari(field)}
                        </label>
                        <div className="relative mt-1">
                          <input
                            id={`dim-${key}`}
                            name={key}
                            type="number"
                            inputMode="decimal"
                            step="0.01"
                            min="0.01"
                            max="200"
                            placeholder="0"
                            value={a[field]}
                            onChange={(e) => ubahBidang(a.id, field, e.target.value)}
                            aria-invalid={errors[key] ? true : undefined}
                            aria-describedby={errors[key] ? `err-${key}` : `help-${key}`}
                            className={kelasInput(key)}
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute right-1 top-1/2 flex h-7 w-8 -translate-y-1/2 items-center justify-center rounded-lg border border-line bg-white font-mono text-xs text-muted"
                          >
                            m
                          </span>
                        </div>
                        {errors[key] ? (
                          errorText(key)
                        ) : (
                          <p id={`help-${key}`} className="mt-1 text-xs text-muted">
                            {helperDari(field)}
                          </p>
                        )}
                      </div>
                    );
                  }
                )}
              </div>
            </fieldset>
          );
        })}
      </div>

      <details
        open={opsiBuka}
        onToggle={(e) => setOpsiBuka(e.currentTarget.open)}
        className="mt-5 rounded-lg border border-line bg-background p-4"
      >
        <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium text-dark [&::-webkit-details-marker]:hidden">
          + Opsi Lengkap (bidang tambahan & pintu/jendela)
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-muted transition-transform ${opsiBuka ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </summary>
        <div className="mt-3 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={tambahBidang}
              disabled={areas.length >= MAKS_BIDANG}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-dashed border-dark/50 bg-white px-3 py-2 text-sm font-semibold text-dark hover:border-dark active:border-b-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Bidang
            </button>
            <p className="text-xs text-muted">
              {areas.length} dari {MAKS_BIDANG} bidang. Total luas = jumlah seluruh bidang.
            </p>
          </div>

          {butuhTinggi && (
            <details
              open={bukaBukaan}
              onToggle={(e) => setBukaBukaan(e.currentTarget.open)}
              className="rounded-lg border border-line bg-white p-3"
            >
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium text-dark [&::-webkit-details-marker]:hidden">
                Ada pintu/jendela? (opsional)
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-muted transition-transform ${bukaBukaan ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </summary>
              <p className="text-xs text-muted">
                1 pintu = 0,9 × 2 m = 1,8 m². 1 jendela = 1 × 1,2 m = 1,2 m². Total bukaan dikurangi
                dari jumlah luas dinding semua bidang. Kosongkan atau isi 0 bila tidak ada.
              </p>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {(
                  [
                    { field: 'pintu', label: 'Jumlah pintu', helper: 'Dihitung 1,8 m² per pintu (0,9 × 2 m).' },
                    { field: 'jendela', label: 'Jumlah jendela', helper: 'Dihitung 1,2 m² per jendela (1 × 1,2 m).' },
                  ] as const
                ).map(({ field, label, helper }) => (
                  <div key={field}>
                    <label htmlFor={`dim-${field}`} className="block text-sm font-medium text-dark">
                      {label}
                    </label>
                    <input
                      id={`dim-${field}`}
                      name={field}
                      type="number"
                      inputMode="numeric"
                      step="1"
                      min="0"
                      max="50"
                      placeholder="0"
                      value={field === 'pintu' ? pintu : jendela}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (field === 'pintu') setPintu(v);
                        else setJendela(v);
                        if (errors[field]) setErrors((er) => ({ ...er, [field]: '' }));
                      }}
                      aria-invalid={errors[field] ? true : undefined}
                      aria-describedby={errors[field] ? `err-${field}` : `help-${field}`}
                      className={`mt-1 ${kelasInput(field)}`}
                    />
                    {errors[field] ? (
                      errorText(field)
                    ) : (
                      <p id={`help-${field}`} className="mt-1 text-xs text-muted">
                        {helper}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>
      </details>

      {errors.umum && (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-error/30 bg-red-50 p-3 text-sm text-error"
        >
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {errors.umum}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={proses}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-dark hover:bg-orange-400 active:border-b-2 active:border-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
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
