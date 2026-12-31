import { describe, it, expect } from 'vitest';
import { calculate } from '@/calculations/engine';
import { buatSvgNota } from './notaPng';

describe('SVG nota PNG', () => {
  it('T-25: SVG memuat toko, material, total, dan teks ter-escape', () => {
    const r = calculate('keramik_lantai', { p: 3, l: 4 });
    const svg = buatSvgNota(r);
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('Toko Harun Jaya');
    expect(svg).toContain('Keramik Lantai');
    expect(svg).toContain('Rp 720.000');
    expect(svg).toContain('NOTA ESTIMASI');
    expect(svg).toContain('EST-2026-');
    expect(svg).toContain('Keramik 40×40 cm');
    expect(svg).toContain('Harga masih simulasi');

    const multi = calculate('keramik_lantai', {
      p: 3,
      l: 4,
      areas: [
        { id: 'a1', label: 'Tamu <A & B>', p: 3, l: 4 },
        { id: 'a2', label: 'Koridor', p: 1, l: 3 },
      ],
    });
    const svg2 = buatSvgNota(multi);
    expect(svg2).toContain('Tamu &lt;A &amp; B&gt;');
    expect(svg2).not.toContain('Tamu <A');
    expect(svg2).toContain('Rp 850.000');
    expect(svg2).toContain('height="');
  });
});
