import type { CalculationResult, LogKalkulator } from '@/types';

export const LOG_KEY = 'bangunrencana_log';
export const LOG_MAX = 20;

/** Susun payload log dari hasil hitung. */
export function buatLog(result: CalculationResult, budgetMax?: number): LogKalkulator {
  const b = result.breakdown;
  return {
    job_type: result.job_type,
    areas: result.areas,
    cutout: {
      pintu: b.pintu,
      jendela: b.jendela,
      potongan_pintu: b.potongan_pintu,
      potongan_jendela: b.potongan_jendela,
    },
    tier: result.tier,
    ...(typeof budgetMax === 'number' && Number.isFinite(budgetMax)
      ? { budget_max: budgetMax }
      : {}),
    total_estimate: result.total,
    timestamp: new Date().toISOString(),
  };
}

/** Susun payload bersih untuk server /api/log. */
function payloadServer(p: LogKalkulator): Record<string, unknown> {
  return {
    job_type: p.job_type,
    mode: typeof p.budget_max === 'number' ? 'budget' : 'hitung',
    areas: p.areas,
    cutout: { pintu: p.cutout.pintu, jendela: p.cutout.jendela },
    tier: p.tier,
    total_estimate: p.total_estimate,
    ...(typeof p.budget_max === 'number' ? { budget_max: p.budget_max } : {}),
  };
}

/**
 * Simpan log kalkulator ke localStorage (backup) dan POST ke /api/log.
 * Best-effort: tidak pernah melempar error; UI tidak diblokir.
 */
export async function saveLog(payload: LogKalkulator): Promise<boolean> {
  // Backup localStorage
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(LOG_KEY);
      let list: unknown[] = [];
      if (raw) {
        try {
          const parsed: unknown = JSON.parse(raw);
          if (Array.isArray(parsed)) list = parsed;
        } catch {
          list = [];
        }
      }
      const next = [...list, payload].slice(-LOG_MAX);
      window.localStorage.setItem(LOG_KEY, JSON.stringify(next));
    }
  } catch {
    // abaikan
  }

  // Kirim ke backend (best-effort)
  try {
    await fetch('/api/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloadServer(payload)),
    });
  } catch {
    // abaikan kegagalan jaringan
  }
  return true;
}

/** Helper: susun payload lalu simpan tanpa menunggu hasil. */
export function logKalkulator(result: CalculationResult, budgetMax?: number): LogKalkulator {
  const payload = buatLog(result, budgetMax);
  void saveLog(payload);
  return payload;
}
