import { describe, it, expect } from 'vitest';
import { calculate } from '@/calculations/engine';
import { initialWizardState, wizardReducer } from './reducer';

describe('wizardReducer', () => {
  it('T-15: alur pick → input → result → ubah ukuran → reset', () => {
    let s = wizardReducer(initialWizardState, { type: 'PICK_JOB', jobType: 'pasangan_bata' });
    expect(s.step).toBe('input');
    expect(s.jobType).toBe('pasangan_bata');
    expect(s.dimensions).toEqual({ p: null, l: null, t: null });

    s = wizardReducer(s, {
      type: 'SET_DIMENSIONS',
      dimensions: { p: 3, l: 4, t: 2.5 },
    });
    expect(s.dimensions).toEqual({ p: 3, l: 4, t: 2.5 });

    const result = calculate('pasangan_bata', { p: 3, l: 4, t: 2.5 });
    s = wizardReducer(s, { type: 'CALCULATE', result });
    expect(s.step).toBe('result');
    expect(s.result?.total).toBe(673800);
    expect(s.error).toBeNull();

    s = wizardReducer(s, { type: 'BACK_TO_INPUT' });
    expect(s.step).toBe('input');
    expect(s.result).toBeNull();
    expect(s.jobType).toBe('pasangan_bata');
    expect(s.dimensions).toEqual({ p: 3, l: 4, t: 2.5 });

    s = wizardReducer(s, { type: 'RESET' });
    expect(s).toEqual(initialWizardState);
  });

  it('T-15b: mode tukang bertahan saat reset, dan bisa diubah balik', () => {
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
    s = wizardReducer(s, { type: 'SET_DIMENSIONS', dimensions: { p: 2, l: 2, t: null } });

    const sama = wizardReducer(s, { type: 'PICK_JOB', jobType: 'keramik_lantai' });
    expect(sama.dimensions).toEqual({ p: 2, l: 2, t: null });

    const beda = wizardReducer(s, { type: 'PICK_JOB', jobType: 'pengecatan' });
    expect(beda.dimensions).toEqual({ p: null, l: null, t: null });
    expect(beda.jobType).toBe('pengecatan');
  });

  it('T-15d: SET_ERROR dan RESTORE bekerja', () => {
    let s = wizardReducer(initialWizardState, { type: 'SET_ERROR', error: 'rusak' });
    expect(s.error).toBe('rusak');

    const result = calculate('keramik_lantai', { p: 2, l: 2 });
    s = wizardReducer(s, {
      type: 'RESTORE',
      state: {
        step: 'result',
        jobType: 'keramik_lantai',
        dimensions: { p: 2, l: 2, t: null },
        result,
        error: null,
      },
    });
    expect(s.step).toBe('result');
    expect(s.error).toBeNull();
    expect(s.result?.total).toBe(275000);
  });
});
