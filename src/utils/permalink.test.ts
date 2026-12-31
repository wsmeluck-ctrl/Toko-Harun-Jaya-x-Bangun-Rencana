import { describe, it, expect } from 'vitest';
import { buildPermalink, jobToSlug, parsePermalink, slugToJob } from './permalink';

describe('permalink', () => {
  it('T-13: slug dua arah dan build/parse berputar balik', () => {
    expect(jobToSlug('keramik_lantai')).toBe('keramik');
    expect(jobToSlug('pengecatan')).toBe('cat');
    expect(jobToSlug('pasangan_bata')).toBe('bata');
    expect(slugToJob('keramik')).toBe('keramik_lantai');
    expect(slugToJob('cat')).toBe('pengecatan');
    expect(slugToJob('bata')).toBe('pasangan_bata');
    expect(slugToJob('lain')).toBeNull();
    expect(slugToJob(null)).toBeNull();

    const linkKeramik = buildPermalink('keramik_lantai', { p: 3, l: 4 });
    expect(linkKeramik).toBe('?job=keramik&p=3&l=4&tier=standar');
    expect(parsePermalink(linkKeramik)).toEqual({
      jobType: 'keramik_lantai',
      tier: 'standar',
      dims: { p: 3, l: 4 },
    });

    const linkBata = buildPermalink('pasangan_bata', { p: 3, l: 4, t: 3 }, 'premium');
    expect(linkBata).toBe('?job=bata&p=3&l=4&t=3&tier=premium');
    expect(parsePermalink(linkBata)).toEqual({
      jobType: 'pasangan_bata',
      tier: 'premium',
      dims: { p: 3, l: 4, t: 3 },
    });
  });

  it('T-13b: tinggi default 2,5 dan tier default standar dipakai bila tidak ada di URL', () => {
    expect(parsePermalink('?job=cat&p=3&l=4')).toEqual({
      jobType: 'pengecatan',
      tier: 'standar',
      dims: { p: 3, l: 4, t: 2.5 },
    });
    expect(parsePermalink('?job=cat&p=3&l=4&tier=ngawur')?.tier).toBe('standar');
  });

  it('T-13c: URL rusak atau tidak lengkap menghasilkan null', () => {
    expect(parsePermalink('')).toBeNull();
    expect(parsePermalink('?job=keramik')).toBeNull();
    expect(parsePermalink('?job=keramik&p=3')).toBeNull();
    expect(parsePermalink('?job=lain&p=3&l=4')).toBeNull();
    expect(parsePermalink('?job=keramik&p=0&l=4')).toBeNull();
    expect(parsePermalink('?job=keramik&p=-2&l=4')).toBeNull();
    expect(parsePermalink('?job=keramik&p=abc&l=4')).toBeNull();
    expect(parsePermalink('?job=keramik&p=3&l=500')).toBeNull();
    expect(parsePermalink('?job=bata&p=3&l=4&t=2.5&pintu=-1')).toBeNull();
    expect(parsePermalink('?job=bata&p=3&l=4&t=2.5&jendela=1.5')).toBeNull();
  });

  it('T-13d: pintu & jendela hanya ditulis dan dibaca bila lebih dari 0', () => {
    const link = buildPermalink(
      'pasangan_bata',
      { p: 3, l: 4, t: 2.5, pintu: 2, jendela: 1 },
      'hemat'
    );
    expect(link).toBe('?job=bata&p=3&l=4&t=2.5&tier=hemat&pintu=2&jendela=1');
    expect(parsePermalink(link)).toEqual({
      jobType: 'pasangan_bata',
      tier: 'hemat',
      dims: { p: 3, l: 4, t: 2.5, pintu: 2, jendela: 1 },
    });

    const nol = buildPermalink('pasangan_bata', { p: 3, l: 4, t: 2.5, pintu: 0, jendela: 0 });
    expect(nol).toBe('?job=bata&p=3&l=4&t=2.5&tier=standar');
    expect(parsePermalink(nol)).toEqual({
      jobType: 'pasangan_bata',
      tier: 'standar',
      dims: { p: 3, l: 4, t: 2.5 },
    });
  });
});
