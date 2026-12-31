import { describe, it, expect } from 'vitest';
import { calculate } from '@/calculations/engine';
import { emptyDims, initialWizardState, wizardReducer } from './reducer';

const dimsBata = { p: 3, l: 4, t: 2.5, pintu: 0, jendela: 0 };

describe('wizardReducer', () => {
  it('T-15: alur pick → input → result → ubah ukuran → reset', () => {
    let s = wizardReducer(initialWizardState, { type: 'PICK_JOB', jobType: 'pasangan_bata' });
    expect(s.step).toBe('input');
    expect(s.jobType).toBe('pasangan_bata');
    expect(s.dimensions).toEqual(emptyDims);

    s = wizardReducer(s, { type: 'SET_DIMENSIONS', dimensions: dimsBata });
    expect(s.dimensions).toEqual(dimsBata);

    const result = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5, pintu: 0, jendela: 0 });
    s = wizardReducer(s, { type: 'CALCULATE', result });
    expect(s.step).toBe('result');
    expect(s.result?.total).toBe(2773700);
    expect(s.error).toBeNull();

    s = wizardReducer(s, { type: 'BACK_TO_INPUT' });
    expect(s.step).toBe('input');
    expect(s.result).toBeNull();
    expect(s.jobType).toBe('pasangan_bata');
    expect(s.dimensions).toEqual(dimsBata);

    s = wizardReducer(s, { type: 'RESET' });
    expect(s).toEqual(initialWizardState);
  });

  it('T-15b: mode tukang dan tier bertahan saat reset, dan bisa diubah balik', () => {
    let s = wizardReducer(initialWizardState, { type: 'TOGGLE_MODE' });
    expect(s.mode).toBe('tukang');
    s = wizardReducer(s, { type: 'PICK_JOB', jobType: 'keramik_lantai' });
    s = wizardReducer(s, { type: 'RESET' });
    expect(s.mode).toBe('tukang');
    expect(s.step).toBe('pick');
    s = wizardReducer(s, { type: 'TOGGLE_MODE' });
    expect(s.mode).toBe('awam');
  });

  it('T-15c: ganti pekerjaan mengosongkan ukuran, pekerjaan sama mempertahankan ukuran', () => {
    let s = wizardReducer(initialWizardState, { type: 'PICK_JOB', jobType: 'keramik_lantai' });
    const dimsKeramik = { p: 2, l: 2, t: null, pintu: null, jendela: null };
    s = wizardReducer(s, { type: 'SET_DIMENSIONS', dimensions: dimsKeramik });

    const sama = wizardReducer(s, { type: 'PICK_JOB', jobType: 'keramik_lantai' });
    expect(sama.dimensions).toEqual(dimsKeramik);

    const beda = wizardReducer(s, { type: 'PICK_JOB', jobType: 'pengecatan' });
    expect(beda.dimensions).toEqual(emptyDims);
    expect(beda.jobType).toBe('pengecatan');
  });

  it('T-15d: SET_ERROR, RESTORE, dan SET_TIER bekerja', () => {
    let s = wizardReducer(initialWizardState, { type: 'SET_ERROR', error: 'rusak' });
    expect(s.error).toBe('rusak');

    const result = calculate('keramik_lantai', { p: 2, l: 2 });
    s = wizardReducer(s, {
      type: 'RESTORE',
      state: {
        step: 'result',
        jobType: 'keramik_lantai',
        dimensions: { p: 2, l: 2, t: null, pintu: null, jendela: null },
        tier: 'standar',
        result,
        error: null,
      },
    });
    expect(s.step).toBe('result');
    expect(s.error).toBeNull();
    expect(s.result?.total).toBe(275000);

    const premium = calculate('keramik_lantai', { p: 2, l: 2 }, 'premium');
    s = wizardReducer(s, { type: 'SET_TIER', tier: 'premium', result: premium });
    expect(s.tier).toBe('premium');
    expect(s.result?.tier).toBe('premium');
    expect(s.result?.total).toBe(premium.total);
    expect(s.result?.total).toBeGreaterThan(275000);

    // Reset mempertahankan tier pilihan pengguna.
    s = wizardReducer(s, { type: 'RESET' });
    expect(s.tier).toBe('premium');
    expect(s.step).toBe('pick');
  });
});
