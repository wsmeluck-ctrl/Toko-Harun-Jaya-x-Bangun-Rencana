import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  HISTORY_KEY,
  HISTORY_MAX,
  addHistory,
  buatEntri,
  clearHistory,
  historyId,
  loadHistory,
} from './history';

const memori = new Map<string, string>();

beforeEach(() => {
  memori.clear();
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => memori.get(k) ?? null,
      setItem: (k: string, v: string) => {
        memori.set(k, String(v));
      },
      removeItem: (k: string) => {
        memori.delete(k);
      },
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('riwayat kalkulasi', () => {
  it('T-18: simpan maksimal 5 entri, terbaru di depan', () => {
    for (let i = 1; i <= 6; i++) {
      addHistory(buatEntri('keramik_lantai', { p: i, l: 2 }, 'standar', i * 1000));
    }
    const list = loadHistory();
    expect(list).toHaveLength(HISTORY_MAX);
    expect(list[0].dims.p).toBe(6);
    expect(list[4].dims.p).toBe(2);
    expect(memori.has(HISTORY_KEY)).toBe(true);
  });

  it('T-18b: entri dengan id sama tidak dobel, dipindah ke depan', () => {
    const a = buatEntri('pasangan_bata', { p: 3, l: 4, t: 2.5, pintu: 2 }, 'standar', 2456000);
    const b = buatEntri('keramik_lantai', { p: 2, l: 2 }, 'hemat', 200000);
    addHistory(a);
    addHistory(b);
    addHistory(a);

    const list = loadHistory();
    expect(list).toHaveLength(2);
    expect(list[0].id).toBe(a.id);
    expect(list[1].id).toBe(b.id);
    expect(list[0].dims).toEqual({ p: 3, l: 4, t: 2.5, pintu: 2 });

    expect(historyId('keramik_lantai', { p: 2, l: 2 }, 'hemat')).not.toBe(
      historyId('keramik_lantai', { p: 2, l: 2 }, 'premium')
    );
  });

  it('T-18c: data rusak diabaikan dan clearHistory mengosongkan', () => {
    memori.set(HISTORY_KEY, 'bukan json');
    expect(loadHistory()).toEqual([]);

    memori.set(
      HISTORY_KEY,
      JSON.stringify([
        { id: 'x', jobType: 'salah', dims: { p: 1, l: 1 }, tier: 'standar', total: 1 },
        { id: 'y', jobType: 'keramik_lantai', dims: { p: 2, l: 2 }, tier: 'standar', total: 275000 },
      ])
    );
    const list = loadHistory();
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe('y');

    clearHistory();
    expect(loadHistory()).toEqual([]);
  });
});
