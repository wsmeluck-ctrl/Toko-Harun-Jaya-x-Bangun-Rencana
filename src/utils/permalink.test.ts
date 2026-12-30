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
    expect(linkKeramik).toBe('?job=keramik&p=3&l=4');
    expect(parsePermalink(linkKeramik)).toEqual({
      jobType: 'keramik_lantai',
      dims: { p: 3, l: 4 },
    });

    const linkBata = buildPermalink('pasangan_bata', { p: 3, l: 4, t: 3 });
    expect(linkBata).toBe('?job=bata&p=3&l=4&t=3');
    expect(parsePermalink(linkBata)).toEqual({
      jobType: 'pasangan_bata',
      dims: { p: 3, l: 4, t: 3 },
    });
  });

  it('T-13b: tinggi default 2,5 dipakai bila t tidak ada di URL', () => {
    expect(parsePermalink('?job=cat&p=3&l=4')).toEqual({
      jobType: 'pengecatan',
      dims: { p: 3, l: 4, t: 2.5 },
    });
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
  });
});
