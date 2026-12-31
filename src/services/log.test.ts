import { describe, it, expect } from 'vitest';
import { calculate } from '@/calculations/engine';
import { buatLog, saveLog } from './log';

describe('log kalkulator', () => {
  it('T-26: payload log sesuai kontrak', () => {
    const r = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5, pintu: 2, jendela: 1 });
    const log = buatLog(r);
    expect(log.job_type).toBe('pasangan_bata');
    expect(log.tier).toBe('standar');
    expect(log.areas).toHaveLength(1);
    expect(log.cutout).toEqual({
      pintu: 2,
      jendela: 1,
      potongan_pintu: 3.6,
      potongan_jendela: 1.2,
    });
    expect(log.total_estimate).toBe(2456000);
    expect(log.budget_max).toBeUndefined();
    expect(Number.isNaN(Date.parse(log.timestamp))).toBe(false);

    const denganBudget = buatLog(r, 3000000);
    expect(denganBudget.budget_max).toBe(3000000);
  });

  it('T-26b: saveLog tidak melempar tanpa localStorage', async () => {
    const r = calculate('keramik_lantai', { p: 2, l: 2 });
    await expect(saveLog(buatLog(r))).resolves.toBe(true);
  });
});
