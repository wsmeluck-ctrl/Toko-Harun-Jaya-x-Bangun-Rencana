import { useId } from 'react';

type Kind = 'semen' | 'bata' | 'keramik' | 'cat' | 'besi' | 'pipa' | 'pasir' | 'lainnya';

type Props = { kind?: Kind; className?: string };

const STROKE = '#1F2937';

function Gambar({ kind }: { kind: Kind }) {
  switch (kind) {
    case 'semen':
      return (
        <g>
          <path d="M42 28 H78 L82 35 V58 H38 V35 Z" />
          <path d="M42 28 L47 21 H73 L78 28" />
          <path d="M49 40 H71 M49 46 H66" />
          <path d="M38 50 H82" strokeDasharray="3 3" />
        </g>
      );
    case 'bata':
      return (
        <g>
          {[47, 35, 23].map((y, row) => {
            const xs = row % 2 === 0 ? [26, 50, 74] : [38, 62, 86];
            return xs.map((x) => <rect key={`${row}-${x}`} x={x} y={y} width={22} height={10} />);
          })}
        </g>
      );
    case 'keramik':
      return (
        <g>
          <rect x="34" y="10" width="25" height="25" />
          <rect x="61" y="10" width="25" height="25" />
          <rect x="34" y="37" width="25" height="25" />
          <rect x="61" y="37" width="25" height="25" />
          <path d="M39 30 L54 15 M66 30 L81 15 M39 57 L54 42 M66 57 L81 42" strokeDasharray="2 3" />
        </g>
      );
    case 'cat':
      return (
        <g>
          <rect x="42" y="30" width="36" height="28" rx="2" />
          <ellipse cx="60" cy="30" rx="18" ry="5" />
          <path d="M44 30 C46 15 74 15 76 30" />
          <path d="M48 40 H72 M48 46 H66" />
          <path d="M80 36 C85 38 85 44 81 47" />
        </g>
      );
    case 'besi':
      return (
        <g>
          <path d="M24 54 L76 14 M31 58 L83 18 M38 62 L90 22" />
          <path d="M40 58 L52 46 M56 46 L68 34" />
        </g>
      );
    case 'pipa':
      return (
        <g>
          <rect x="24" y="34" width="46" height="12" />
          <rect x="66" y="29" width="8" height="22" />
          <rect x="74" y="34" width="24" height="12" />
          <path d="M48 46 C48 53 43 56 42 60 M52 46 C52 52 57 55 58 60" strokeDasharray="2 3" />
        </g>
      );
    case 'pasir':
      return (
        <g>
          <path d="M18 58 C30 42 44 38 60 22 C76 38 90 42 102 58 Z" />
          <path d="M15 58 H105" />
          <circle cx="48" cy="48" r="2" />
          <circle cx="62" cy="42" r="2.2" />
          <circle cx="72" cy="51" r="1.8" />
        </g>
      );
    default:
      return <rect x="36" y="20" width="48" height="32" />;
  }
}

export default function ProductWireframe({ kind = 'semen', className }: Props) {
  const base = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gridId = `${base}-grid`;
  const titleId = `${base}-title`;
  return (
    <svg viewBox="0 0 120 72" className={className ?? 'h-16 w-auto'} role="img" aria-labelledby={titleId}>
      <title id={titleId}>{`Ilustrasi ${kind}`}</title>
      <defs>
        <pattern id={gridId} width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M12 0 H0 V12" fill="none" stroke={STROKE} strokeOpacity={0.1} strokeWidth={1} />
        </pattern>
      </defs>
      <rect x="0" y="0" width="120" height="72" fill="#F6F4EE" />
      <rect x="0" y="0" width="120" height="72" fill={`url(#${gridId})`} />
      <g fill="none" stroke={STROKE} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <Gambar kind={kind} />
      </g>
      {/* Tekstur ringan sesuai material */}
      {kind === 'semen' && (
        <g fill={STROKE} opacity="0.12">
          {Array.from({ length: 18 }, (_, i) => (
            <circle key={i} cx={10 + (i * 13) % 100} cy={8 + (i * 19) % 56} r="1.2" />
          ))}
        </g>
      )}
      {kind === 'bata' && (
        <g stroke="#B45309" opacity="0.25" strokeWidth="1">
          {Array.from({ length: 6 }, (_, i) => (
            <line key={i} x1="0" y1={12 + i * 10} x2="120" y2={12 + i * 10} />
          ))}
        </g>
      )}
      {kind === 'pasir' && (
        <g fill={STROKE} opacity="0.18">
          {Array.from({ length: 24 }, (_, i) => (
            <circle key={i} cx={6 + (i * 11) % 108} cy={10 + (i * 17) % 52} r="0.9" />
          ))}
        </g>
      )}
      {kind === 'besi' && (
        <g stroke={STROKE} opacity="0.2" strokeWidth="0.8">
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1={i * 16} y1="0" x2={i * 16 + 24} y2="72" />
          ))}
        </g>
      )}
      {kind === 'keramik' && (
        <g stroke={STROKE} opacity="0.12" strokeWidth="0.8">
          {[30, 60, 90].map((x) => (
            <line key={`v${x}`} x1={x} y1="0" x2={x} y2="72" />
          ))}
          {[18, 36, 54].map((y) => (
            <line key={`h${y}`} x1="0" y1={y} x2="120" y2={y} />
          ))}
        </g>
      )}
      {kind === 'cat' && (
        <g opacity="0.25">
          <circle cx="92" cy="20" r="8" fill="#F97316" />
          <circle cx="98" cy="26" r="5" fill="#FDBA74" />
        </g>
      )}
    </svg>
  );
}
