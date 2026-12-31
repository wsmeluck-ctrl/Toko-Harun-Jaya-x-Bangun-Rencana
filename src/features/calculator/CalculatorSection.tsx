import { useEffect, useReducer, useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import { WASTE_DEFAULT, batasWaste, calculate } from '@/calculations/engine';
import RegMarks from '@/components/RegMarks';
import TransparencyPanel from '@/components/TransparencyPanel';
import { useToast } from '@/components/ToastProvider';
import { tierLabel } from '@/data/hargaTier';
import AdvisorBox from '@/features/advisor/AdvisorBox';
import BudgetMode from '@/features/calculator/BudgetMode';
import DimensionForm from '@/features/calculator/DimensionForm';
import HistoryList from '@/features/calculator/HistoryList';
import JobPicker from '@/features/calculator/JobPicker';
import PresetButtons from '@/features/calculator/PresetButtons';
import Progress from '@/features/calculator/Progress';
import ResultView from '@/features/calculator/ResultView';
import { initialWizardState, wizardReducer } from '@/features/calculator/reducer';
import { TINGGI_DEFAULT, needsTinggi } from '@/features/calculator/validation';
import { addHistory, buatEntri, loadHistory } from '@/utils/history';
import { logKalkulator } from '@/services';
import { buildPermalink, parsePermalink } from '@/utils/permalink';
import { loadState, saveState } from '@/utils/storage';
import type {
  BudgetRecommendation,
  CalcDims,
  CalculationResult,
  HistoryEntry,
  JobType,
  Preset,
  Tier,
  VarianBata,
  WizardDims,
  WizardState,
} from '@/types';

function keWizardDims(dims: CalcDims, jobType: JobType): WizardDims {
  const areas =
    dims.areas && dims.areas.length > 0
      ? dims.areas.map((a, i) => ({
          id: a.id ?? `bidang-${i + 1}`,
          label: a.label ?? `Bidang ${i + 1}`,
          p: a.p,
          l: a.l,
          t: needsTinggi(jobType) ? (a.t ?? TINGGI_DEFAULT) : null,
        }))
      : undefined;
  const dasar = {
    p: dims.p ?? null,
    l: dims.l ?? null,
    ...(areas ? { areas } : {}),
  };
  if (!needsTinggi(jobType)) {
    return { ...dasar, t: null, pintu: null, jendela: null };
  }
  return {
    ...dasar,
    t: dims.t ?? TINGGI_DEFAULT,
    pintu: dims.pintu ?? 0,
    jendela: dims.jendela ?? 0,
  };
}

/** Ubah state wizard (termasuk areas) menjadi CalcDims untuk engine. */
function keCalcDims(d: WizardDims, jobType: JobType): CalcDims | null {
  if (d.p === null || d.l === null) return null;
  if (
    d.areas &&
    d.areas.length > 0 &&
    d.areas.every((a) => a.p !== null && a.l !== null)
  ) {
    const areas = d.areas.map((a, i) => ({
      id: a.id || `bidang-${i + 1}`,
      label: a.label || `Bidang ${i + 1}`,
      p: a.p as number,
      l: a.l as number,
      ...(needsTinggi(jobType) ? { t: a.t ?? TINGGI_DEFAULT } : {}),
    }));
    if (areas.length > 1) {
      return {
        p: d.p,
        l: d.l,
        ...(needsTinggi(jobType)
          ? { t: d.t ?? TINGGI_DEFAULT, pintu: d.pintu ?? 0, jendela: d.jendela ?? 0 }
          : {}),
        areas,
      };
    }
  }
  return needsTinggi(jobType)
    ? { p: d.p, l: d.l, t: d.t ?? TINGGI_DEFAULT, pintu: d.pintu ?? 0, jendela: d.jendela ?? 0 }
    : { p: d.p, l: d.l };
}

function dimsDariPreset(preset: Preset): CalcDims {
  if (needsTinggi(preset.job)) {
    return { p: preset.p, l: preset.l, t: preset.t ?? TINGGI_DEFAULT, pintu: 0, jendela: 0 };
  }
  return { p: preset.p, l: preset.l };
}

/** State awal: URL (?job=&p=&l=&t=&tier=&pintu=&jendela=) menang atas localStorage. */
function initWizard(): WizardState {
  const tersimpan = loadState();
  const mode = tersimpan?.mode ?? 'awam';
  const tier = tersimpan?.tier ?? 'standar';

  if (typeof window !== 'undefined') {
    const dariUrl = parsePermalink(window.location.search);
    if (dariUrl) {
      try {
        const result = calculate(dariUrl.jobType, dariUrl.dims, dariUrl.tier);
        return {
          ...initialWizardState,
          mode,
          tier: dariUrl.tier,
          step: 'result',
          jobType: dariUrl.jobType,
          dimensions: keWizardDims(dariUrl.dims, dariUrl.jobType),
          result,
        };
      } catch {
        // URL rusak untuk engine: lanjut ke localStorage.
      }
    }
  }

  const d = tersimpan?.dimensions;
  if (tersimpan?.jobType && d && d.p !== null && d.l !== null) {
    const jobType = tersimpan.jobType;
    if (!needsTinggi(jobType) || d.t !== null) {
      const dims = keCalcDims(d, jobType);
      if (!dims) return { ...initialWizardState, mode, tier };
      try {
        const result = calculate(jobType, dims, tier);
        return {
          ...initialWizardState,
          mode,
          tier,
          step: tersimpan.step === 'result' ? 'result' : 'input',
          jobType,
          dimensions: d,
          result: tersimpan.step === 'result' ? result : null,
        };
      } catch {
        // data tersimpan tidak cocok lagi: mulai bersih.
      }
    }
  }

  return { ...initialWizardState, mode, tier };
}

export default function CalculatorSection() {
  const [state, dispatch] = useReducer(wizardReducer, undefined, initWizard);
  const notify = useToast();
  const [riwayat, setRiwayat] = useState<HistoryEntry[]>(() =>
    typeof window !== 'undefined' ? loadHistory() : []
  );
  const [sorotan, setSorotan] = useState(0);
  const [waste, setWaste] = useState(WASTE_DEFAULT);
  const [varian, setVarian] = useState<VarianBata>('merah');
  const [skenarioA, setSkenarioA] = useState<CalculationResult | null>(null);
  const [budgetMax, setBudgetMax] = useState<number | null>(null);
  const [budgetBuka, setBudgetBuka] = useState(false);

  // Permalink: tulis ?job=&p=&l=&t=&tier=&pintu=&jendela= setelah hasil dihitung.
  // Bersihkan bila belum ada hasil.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (state.jobType && state.result) {
      const url = `${window.location.pathname}${buildPermalink(
        state.jobType,
        state.result.dimensions,
        state.tier
      )}`;
      window.history.replaceState(null, '', url);
    } else if (window.location.search) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [state.jobType, state.result, state.tier]);

  useEffect(() => {
    saveState(state);
  }, [state]);

  // Simpan hasil ke riwayat (maks 5, duplikat dipindah ke depan).
  useEffect(() => {
    if (!state.result || !state.jobType) return;
    setRiwayat(
      addHistory(
        buatEntri(state.jobType, state.result.dimensions, state.tier, state.result.total)
      )
    );
  }, [state.result, state.jobType, state.tier]);

  // Catat log hitungan (best-effort; siap diganti Supabase).
  useEffect(() => {
    if (!state.result) return;
    logKalkulator(state.result, budgetMax ?? undefined);
  }, [state.result, budgetMax]);

  function gagalHitung() {
    const pesan = 'Perhitungan gagal. Coba lagi atau hubungi toko lewat WhatsApp.';
    dispatch({ type: 'SET_ERROR', error: pesan });
    notify(pesan);
  }

  function pilihJob(jobType: JobType) {
    setBudgetMax(null);
    dispatch({ type: 'PICK_JOB', jobType });
  }

  function hitung(dims: CalcDims) {
    if (!state.jobType) return;
    try {
      const result = calculate(state.jobType, dims, state.tier, waste, varian);
      dispatch({
        type: 'SET_DIMENSIONS',
        dimensions: keWizardDims(dims, state.jobType),
      });
      dispatch({ type: 'CALCULATE', result });
    } catch {
      gagalHitung();
    }
  }

  function pakaiPreset(preset: Preset) {
    setBudgetMax(null);
    const dims = dimsDariPreset(preset);
    try {
      const result = calculate(preset.job, dims, state.tier, waste, varian);
      dispatch({
        type: 'RESTORE',
        state: {
          step: 'result',
          jobType: preset.job,
          dimensions: keWizardDims(dims, preset.job),
          tier: state.tier,
          result,
          error: null,
        },
      });
    } catch {
      gagalHitung();
    }
  }

  function pilihTier(tier: Tier) {
    if (!state.jobType || !state.result || tier === state.tier) return;
    try {
      const result = calculate(state.jobType, state.result.dimensions, tier, waste, varian);
      dispatch({ type: 'SET_TIER', tier, result });
      notify(`Paket ${tierLabel[tier]} dipilih.`);
    } catch {
      gagalHitung();
    }
  }

  function pilihWaste(bagian: number) {
    if (!state.jobType || !state.result) return;
    const w = batasWaste(bagian);
    setWaste(w);
    try {
      const result = calculate(state.jobType, state.result.dimensions, state.tier, w, varian);
      dispatch({ type: 'RESTORE', state: { result } });
    } catch {
      gagalHitung();
    }
  }

  function pilihVarian(v: VarianBata) {
    if (!state.jobType || !state.result) return;
    setVarian(v);
    try {
      const result = calculate(state.jobType, state.result.dimensions, state.tier, waste, v);
      dispatch({ type: 'RESTORE', state: { result } });
    } catch {
      gagalHitung();
    }
  }

  // Drag-to-measure: garis dimensi di denah mengubah p atau l (snap 0,5 m).
  function ubahUkuran(ubah: { p?: number; l?: number }) {
    if (!state.jobType || !state.result) return;
    const dims: CalcDims = { ...state.result.dimensions, ...ubah };
    try {
      const result = calculate(state.jobType, dims, state.tier, waste, varian);
      dispatch({
        type: 'RESTORE',
        state: { dimensions: keWizardDims(dims, state.jobType), result },
      });
    } catch {
      gagalHitung();
    }
  }

  function simpanSkenarioA() {
    if (!state.jobType || !state.result) return;
    setSkenarioA(state.result);
    notify('Skenario A disimpan. Hitung skenario kedua untuk membandingkan.');
  }

  function pulihkan(entry: HistoryEntry) {
    setBudgetMax(null);
    try {
      const result = calculate(entry.jobType, entry.dims, entry.tier, waste, varian);
      dispatch({
        type: 'RESTORE',
        state: {
          step: 'result',
          jobType: entry.jobType,
          dimensions: keWizardDims(entry.dims, entry.jobType),
          tier: entry.tier,
          result,
          error: null,
        },
      });
      notify('Riwayat dipulihkan.');
    } catch {
      gagalHitung();
    }
  }

  function terapkanSaran(jobType: JobType, saran: WizardDims) {
    setBudgetMax(null);
    dispatch({ type: 'PICK_JOB', jobType });
    dispatch({ type: 'SET_DIMENSIONS', dimensions: saran });
    setSorotan((n) => n + 1);
  }

  function terapkanBudget(rec: BudgetRecommendation) {
    try {
      dispatch({
        type: 'RESTORE',
        state: {
          step: 'result',
          jobType: rec.preset.job,
          dimensions: keWizardDims(rec.result.dimensions, rec.preset.job),
          tier: rec.tier,
          result: rec.result,
          error: null,
        },
      });
      setWaste(rec.result.waste);
      setVarian(rec.result.varian ?? 'merah');
      setBudgetMax(rec.budget_max);
      notify(`Paket ${rec.preset.label} (${tierLabel[rec.tier]}) diterapkan.`);
    } catch {
      gagalHitung();
    }
  }

  function resetSemua() {
    setBudgetMax(null);
    setSkenarioA(null);
    dispatch({ type: 'RESET' });
  }

  return (
    <section id="kalkulator" className="scroll-mt-24 bg-blueprint-grid py-16 md:py-24">
      <div className="relative mx-auto max-w-6xl px-4 md:px-6">
        <RegMarks />
        <div className="no-print max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            SECTION 02 — KALKULATOR
          </p>
          <h2 className="mt-2 text-2xl font-bold md:text-3xl">Hitung kebutuhan material</h2>
          <p className="mt-3 text-muted">
            Tiga langkah singkat. Hasilnya berupa nota yang bisa dikirim ke WhatsApp toko atau
            dicetak.
          </p>
        </div>

        <div className="no-print mt-6">
          <AdvisorBox onApply={terapkanSaran} />
        </div>

        <div className="no-print mt-6">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Coba cepat</p>
          <PresetButtons aktif={state.jobType} onPick={pakaiPreset} />
        </div>

        <div className="no-print mt-6">
          <button
            type="button"
            aria-expanded={budgetBuka}
            onClick={() => setBudgetBuka((v) => !v)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold text-dark hover:border-dark active:border-b-2"
          >
            {budgetBuka ? '− Tutup Sesuaikan Budget' : '+ Sesuaikan Budget'}
          </button>
          <p className="mt-2 text-xs text-muted">
            Hitung Kebutuhan: masukkan ukuran sendiri. Sesuaikan Budget: cari paket yang muat
            dengan budget (opsional, lanjutan).
          </p>
          {budgetBuka && (
            <div className="mt-4">
              <BudgetMode onApply={terapkanBudget} />
            </div>
          )}
        </div>

        <div className="no-print mt-6">
          <Progress step={state.step} />
        </div>

        <div className="mt-4">
          {state.error && (
            <div
              role="alert"
              className="no-print mb-4 flex items-start gap-2 rounded-lg border border-error/30 bg-red-50 p-4 text-sm text-error"
            >
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {state.error}
            </div>
          )}

          <div key={state.step} className="step-enter">
            {state.step === 'pick' && <JobPicker onPick={pilihJob} />}

            {state.step === 'input' && state.jobType && (
              <DimensionForm
                jobType={state.jobType}
                dimensions={state.dimensions}
                highlight={sorotan}
                onBack={() => dispatch({ type: 'RESET' })}
                onSubmit={hitung}
              />
            )}

            {state.step === 'result' && state.result && (
              <ResultView
                result={state.result}
                mode={state.mode}
                budgetMax={budgetMax}
                onToggleMode={() => dispatch({ type: 'TOGGLE_MODE' })}
                onPickTier={pilihTier}
                onPickWaste={pilihWaste}
                onPickVarian={pilihVarian}
                onResize={state.result.jumlah_bidang === 1 ? ubahUkuran : undefined}
                skenarioA={skenarioA}
                onSaveSkenarioA={simpanSkenarioA}
                onBack={() => dispatch({ type: 'BACK_TO_INPUT' })}
                onReset={resetSemua}
              />
            )}
          </div>
        </div>

        <div className="no-print mt-8">
          <HistoryList items={riwayat} onRestore={pulihkan} />
        </div>

        <div className="mt-8">
          <TransparencyPanel />
        </div>
      </div>
    </section>
  );
}
