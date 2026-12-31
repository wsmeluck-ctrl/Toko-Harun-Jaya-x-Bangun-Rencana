import { useId } from 'react';

type Props = {
  kategori: string;
  className?: string;
};

const STROKE = '#1F2937';
const PANEL = '#F6F4EE';

function Gambar({ kategori }: { kategori: string }) {
  switch (kategori) {
    case 'Semen':
      return (
        <g>
          {/* karung semen */}
          <path d="M42 28 H78 L82 35 V58 H38 V35 Z" />
          <path d="M42 28 L47 21 H73 L78 28" />
          <path d="M49 40 H71 M49 46 H66" />
          <path d="M38 50 H82" strokeDasharray="3 3" />
        </g>
      );
    case 'Perekat':
      return (
        <g>
          {/* karung perekat + sekop kecil */}
          <path d="M36 30 H66 L70 37 V58 H32 V37 Z" />
          <path d="M36 30 L41 23 H61 L66 30" />
          <path d="M40 42 H58 M40 48 H54" />
          <path d="M72 52 L92 40 L97 45 L77 57 Z" />
          <path d="M92 40 L99 32" />
        </g>
      );
    case 'Bata':
      return (
        <g>
          {/* tumpukan bata, baris ganjil digeser */}
          {[47, 35, 23].map((y, row) => {
            const xs = row % 2 === 0 ? [26, 50, 74] : [38, 62, 86];
            return xs.map((x) => (
              <rect key={`${row}-${x}`} x={x} y={y} width={22} height={10} />
            ));
          })}
        </g>
      );
    case 'Keramik':
      return (
        <g>
          {/* grid keramik 2x2 dengan garis nat */}
          <rect x="34" y="10" width="25" height="25" />
          <rect x="61" y="10" width="25" height="25" />
          <rect x="34" y="37" width="25" height="25" />
          <rect x="61" y="37" width="25" height="25" />
          <path d="M39 30 L54 15 M66 30 L81 15 M39 57 L54 42 M66 57 L81 42" strokeDasharray="2 3" />
        </g>
      );
    case 'Cat':
      return (
        <g>
          {/* kaleng cat + gagang kawat */}
          <rect x="42" y="30" width="36" height="28" rx="2" />
          <ellipse cx="60" cy="30" rx="18" ry="5" />
          <path d="M44 30 C46 15 74 15 76 30" />
          <path d="M48 40 H72 M48 46 H66" />
          <path d="M80 36 C85 38 85 44 81 47" />
        </g>
      );
    case 'Agregat':
      return (
        <g>
          {/* tumpukan pasir / split */}
          <path d="M18 58 C30 42 44 38 60 22 C76 38 90 42 102 58 Z" />
          <path d="M15 58 H105" />
          <circle cx="48" cy="48" r="2" />
          <circle cx="62" cy="42" r="2.2" />
          <circle cx="72" cy="51" r="1.8" />
        </g>
      );
    case 'Besi':
      return (
        <g>
          {/* ikatan batang besi */}
          <path d="M24 54 L76 14 M31 58 L83 18 M38 62 L90 22" />
          <path d="M40 58 L52 46 M56 46 L68 34" />
        </g>
      );
    case 'Plumbing':
      return (
        <g>
          {/* pipa dengan sambungan */}
          <rect x="24" y="34" width="46" height="12" />
          <rect x="66" y="29" width="8" height="22" />
          <rect x="74" y="34" width="24" height="12" />
          <path d="M48 46 C48 53 43 56 42 60 M52 46 C52 52 57 55 58 60" strokeDasharray="2 3" />
        </g>
      );
    default:
      return <rect x="36" y="20" width="48" height="32" />;
  }
}

/** Ilustrasi wireframe SVG per kategori material di atas mini-grid (0 KB library). */
export default function MaterialSketch({ kategori, className }: Props) {
  const base = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gridId = `${base}-grid`;
  const titleId = `${base}-title`;

  return (
    <svg
      viewBox="0 0 120 72"
      className={className ?? 'h-14 w-auto'}
      role="img"
      aria-labelledby={titleId}
    >
      <title id={titleId}>{`Ilustrasi ${kategori.toLowerCase()}`}</title>
      <defs>
        <pattern id={gridId} width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M12 0 H0 V12" fill="none" stroke={STROKE} strokeOpacity={0.1} strokeWidth={1} />
        </pattern>
      </defs>
      <rect x="0" y="0" width="120" height="72" fill={PANEL} />
      <rect x="0" y="0" width="120" height="72" fill={`url(#${gridId})`} />
      <g
        fill="none"
        stroke={STROKE}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Gambar kategori={kategori} />
      </g>
    </svg>
  );
}
