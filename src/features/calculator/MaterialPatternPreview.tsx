import { useId, useState } from 'react';
import { getDemoImage } from '@/utils/demoImages';
import type { CalculationResult } from '@/types';

type Variant = 'polos' | 'garis' | 'diamond';

const labelVariant: Record<Variant, string> = {
  polos: 'Polos',
  garis: 'Garis',
  diamond: 'Diamond',
};

const PATTERN_PRESET: Record<Variant, string> = {
  polos: '/images/pola-polos.webp',
  garis: '/images/pola-garis.webp',
  diamond: '/images/pola-diamond.webp',
};

const catSwatches: { nama: string; hex: string }[] = [
  { nama: 'Putih', hex: '#FFFFFF' },
  { nama: 'Krem', hex: '#F5EFE0' },
  { nama: 'Abu muda', hex: '#D1D5DB' },
  { nama: 'Biru muda', hex: '#BFDBFE' },
  { nama: 'Hijau muda', hex: '#BBF7D0' },
];

/** Ubin 40×40 cm: grid 4×4, tiga pola (polos, garis, diamond). */
function TilePattern({ variant, titleId }: { variant: Variant; titleId: string }) {
  const n = 4;
  const cell = 24;
  const size = n * cell;
  const gap = 1.5;
  const s = cell - gap * 2;
  const tiles = Array.from({ length: n * n }, (_, i) => ({
    r: Math.floor(i / n),
    c: i % n,
  }));

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-auto w-full" role="img" aria-labelledby={titleId}>
      <title id={titleId}>{`Pola keramik ${labelVariant[variant].toLowerCase()} 40×40 cm`}</title>
      <rect width={size} height={size} fill="#E5E7EB" />
      {tiles.map(({ r, c }) => {
        const x = c * cell + gap;
        const y = r * cell + gap;
        const cx = x + s / 2;
        const cy = y + s / 2;
        return (
          <g key={`${r}-${c}`}>
            <rect x={x} y={y} width={s} height={s} fill="#FFFFFF" stroke="#D1D5DB" strokeWidth={0.75} />
            {variant === 'garis' && (
              <line
                x1={x + 3}
                y1={y + s - 3}
                x2={x + s - 3}
                y2={y + 3}
                stroke="#9CA3AF"
                strokeWidth={1.5}
              />
            )}
            {variant === 'diamond' && (
              <polygon
                points={`${cx},${cy - 6} ${cx + 6},${cy} ${cx},${cy + 6} ${cx - 6},${cy}`}
                fill="#F97316"
                fillOpacity={0.25}
                stroke="#F97316"
                strokeWidth={1}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function PatternTile({
  variant,
  titleId,
  imageSrc,
}: {
  variant: Variant;
  titleId: string;
  imageSrc?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = imageSrc ?? getDemoImage(`pattern-${variant}`) ?? PATTERN_PRESET[variant];
  if (failed || !src) {
    return <TilePattern variant={variant} titleId={titleId} />;
  }
  return (
    <img
      src={src}
      alt={`Pola keramik ${labelVariant[variant].toLowerCase()} 40×40 cm`}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="h-auto w-full rounded-sm border border-line object-cover"
    />
  );
}

/** Susunan bata half-brick bond: baris ganjil digeser setengah bata. */
function BrickPattern({ titleId }: { titleId: string }) {
  const W = 240;
  const H = 120;
  const bw = 60;
  const bh = 30;
  const bricks: { x: number; y: number }[] = [];
  for (let r = 0; r < 4; r++) {
    const y = r * bh;
    const off = r % 2 === 0 ? 0 : -bw / 2;
    for (let x = off; x < W; x += bw) bricks.push({ x, y });
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby={titleId}>
      <title id={titleId}>Pola susunan bata half-brick bond</title>
      <rect width={W} height={H} fill="#E5E7EB" />
      {bricks.map((b, i) => (
        <rect
          key={i}
          x={b.x + 1.5}
          y={b.y + 1.5}
          width={bw - 3}
          height={bh - 3}
          fill="#F97316"
          fillOpacity={0.25}
          stroke="#9CA3AF"
          strokeWidth={0.75}
        />
      ))}
    </svg>
  );
}

type Props = {
  result: CalculationResult;
  /** Fan deck warna cat: klik swatch → warna dipakai di elevasi dinding. */
  onPickCat?: (hex: string) => void;
  catColor?: string;
  /** Opsional: URL foto per pola (polos/garis/diamond). */
  patternImages?: Partial<Record<Variant, string>>;
};

/** Pratinjau pola material sesuai jenis pekerjaan (SVG murni, tanpa gambar). */
export default function MaterialPatternPreview({ result, onPickCat, catColor, patternImages }: Props) {
  const base = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const judul =
    result.job_type === 'keramik_lantai'
      ? 'Pola keramik 40×40 cm'
      : result.job_type === 'pengecatan'
        ? 'Pilihan warna cat'
        : 'Susunan bata merah';

  return (
    <section
      className="no-print rounded-lg border border-line bg-white p-4"
      aria-labelledby={`${base}-judul`}
    >
      <p className="font-mono text-xs uppercase tracking-wide text-muted">Pratinjau material</p>
      <h3 id={`${base}-judul`} className="mt-1 text-sm font-semibold text-dark">
        {judul}
      </h3>

      {result.job_type === 'keramik_lantai' && (
        <div className="mt-3 grid max-w-md grid-cols-3 gap-3">
          {(['polos', 'garis', 'diamond'] as const).map((v) => (
            <figure key={v}>
              <PatternTile variant={v} titleId={`${base}-${v}`} imageSrc={patternImages?.[v]} />
              <figcaption className="mt-1 text-center text-xs text-muted">
                {labelVariant[v]}
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {result.job_type === 'pengecatan' && (
        <div className="mt-3">
          <p className="text-xs text-muted">
            Fan deck warna: klik kartu untuk melihat warna di elevasi dinding.
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {catSwatches.map((s, i) => {
              const aktif = catColor ? catColor === s.hex : i === 3;
              return (
                <li key={s.nama} className="w-20">
                  <button
                    type="button"
                    aria-pressed={aktif}
                    aria-label={`Warna cat ${s.nama}`}
                    onClick={() => onPickCat?.(s.hex)}
                    className={`block min-h-[44px] w-full rounded-lg border-2 bg-white p-1 text-left transition-transform hover:-translate-y-1 motion-reduce:transition-none ${
                      aktif ? 'border-primary' : 'border-line'
                    }`}
                    style={{ transform: `rotate(${(i - 2) * 1.2}deg)` }}
                  >
                    <span
                      className="block h-12 w-full rounded-sm border border-line"
                      style={{ backgroundColor: s.hex }}
                      aria-hidden="true"
                    />
                    <span className="mt-1 block text-center text-[11px] text-dark">{s.nama}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {result.job_type === 'pasangan_bata' && (
        <div className="mt-3 max-w-xs">
          <BrickPattern titleId={`${base}-bata`} />
        </div>
      )}

      <p className="mt-3 text-xs text-muted">Ilustrasi pola, bukan hasil akhir aktual.</p>
    </section>
  );
}
