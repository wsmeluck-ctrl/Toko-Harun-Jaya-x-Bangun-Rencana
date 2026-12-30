import { useEffect, useReducer } from 'react';
import { TriangleAlert } from 'lucide-react';
import { calculate } from '@/calculations/engine';
import AdvisorBox from '@/features/advisor/AdvisorBox';
import DimensionForm from '@/features/calculator/DimensionForm';
import JobPicker from '@/features/calculator/JobPicker';
import PresetButtons from '@/features/calculator/PresetButtons';
import Progress from '@/features/calculator/Progress';
import ResultView from '@/features/calculator/ResultView';
import { initialWizardState, wizardReducer } from '@/features/calculator/reducer';
import {
  TINGGI_DEFAULT,
  needsTinggi,
} from '@/features/calculator/validation';
import { buildPermalink, parsePermalink } from '@/utils/permalink';
import { loadState, saveState } from '@/utils/storage';
import type { JobType, Preset, WizardState } from '@/types';

type CalcDims = { p: number; l: number; t?: number };

function dimsDariPreset(preset: Preset): CalcDims {
  if (needsTinggi(preset.job)) {
    return { p: preset.p, l: preset.l, t: preset.t ?? TINGGI_DEFAULT };
  }
  return { p: preset.p, l: preset.l };
}

/** State awal: URL (?job=&p=&l=&t=) menang atas localStorage. */
function initWizard(): WizardState {
  const tersimpan = loadState();
  const mode = tersimpan?.mode ?? 'awam';

  if (typeof window !== 'undefined') {
    const dariUrl = parsePermalink(window.location.search);
    if (dariUrl) {
      try {
        const result = calculate(dariUrl.jobType, dariUrl.dims);
        return {
          ...initialWizardState,
          mode,
          step: 'result',
          jobType: dariUrl.jobType,
          dimensions: { p: dariUrl.dims.p, l: dariUrl.dims.l, t: dariUrl.dims.t ?? null },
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
      const dims: CalcDims = { p: d.p, l: d.l, ...(d.t !== null ? { t: d.t } : {}) };
      try {
        const result = calculate(jobType, dims);
        return {
          ...initialWizardState,
          mode,
          step: tersimpan.step === 'result' ? 'result' : 'input',
          jobType,
          dimensions: { p: d.p, l: d.l, t: d.t },
          result: tersimpan.step === 'result' ? result : null,
        };
      } catch {
        // data tersimpan tidak cocok lagi: mulai bersih.
      }
    }
  }

  return { ...initialWizardState, mode };
}

export default function CalculatorSection() {
  const [state, dispatch] = useReducer(wizardReducer, undefined, initWizard);

  // Permalink: tulis ?job=&p=&l=&t= setelah hasil dihitung. Bersihkan bila belum ada hasil.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (state.jobType && state.result) {
      const url = `${window.location.pathname}${buildPermalink(
        state.jobType,
        state.result.dimensions
      )}`;
      window.history.replaceState(null, '', url);
    } else if (window.location.search) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [state.jobType, state.result]);

  useEffect(() => {
    saveState(state);
  }, [state]);

  function pilihJob(jobType: JobType) {
    dispatch({ type: 'PICK_JOB', jobType });
  }

  function hitung(dims: CalcDims) {
    if (!state.jobType) return;
    try {
      const result = calculate(state.jobType, dims);
      dispatch({
        type: 'SET_DIMENSIONS',
        dimensions: { p: dims.p, l: dims.l, t: dims.t ?? null },
      });
      dispatch({ type: 'CALCULATE', result });
    } catch {
      dispatch({
        type: 'SET_ERROR',
        error: 'Perhitungan gagal. Coba lagi atau hubungi toko lewat WhatsApp.',
      });
    }
  }

  function pakaiPreset(preset: Preset) {
    const dims = dimsDariPreset(preset);
    try {
      const result = calculate(preset.job, dims);
      dispatch({
        type: 'RESTORE',
        state: {
          step: 'result',
          jobType: preset.job,
          dimensions: { p: dims.p, l: dims.l, t: dims.t ?? null },
          result,
          error: null,
        },
      });
    } catch {
      dispatch({
        type: 'SET_ERROR',
        error: 'Perhitungan gagal. Coba lagi atau hubungi toko lewat WhatsApp.',
      });
    }
  }

  function terapkanSaran(jobType: JobType, saran: CalcDims) {
    dispatch({ type: 'PICK_JOB', jobType });
    dispatch({
      type: 'SET_DIMENSIONS',
      dimensions: {
        p: saran.p,
        l: saran.l,
        t: needsTinggi(jobType) ? (saran.t ?? TINGGI_DEFAULT) : null,
      },
    });
  }

  return (
    <section id="kalkulator" className="scroll-mt-24 py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="no-print max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            Kalkulator material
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

          {state.step === 'pick' && <JobPicker onPick={pilihJob} />}

          {state.step === 'input' && state.jobType && (
            <DimensionForm
              jobType={state.jobType}
              dimensions={state.dimensions}
              onBack={() => dispatch({ type: 'RESET' })}
              onSubmit={hitung}
            />
          )}

          {state.step === 'result' && state.result && (
            <ResultView
              result={state.result}
              mode={state.mode}
              onToggleMode={() => dispatch({ type: 'TOGGLE_MODE' })}
              onBack={() => dispatch({ type: 'BACK_TO_INPUT' })}
              onReset={() => dispatch({ type: 'RESET' })}
            />
          )}
        </div>
      </div>
    </section>
  );
}
