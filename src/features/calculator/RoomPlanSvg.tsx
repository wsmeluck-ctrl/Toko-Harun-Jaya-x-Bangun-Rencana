import { useId, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { formatQty } from '@/utils/format';
import type { CalculationResult } from '@/types';

type Props = {
  result: CalculationResult;
  /** Dipanggil saat pengguna menggeser garis dimensi (snap 0,5 m). */
  onResize?: (ubah: { p?: number; l?: number }) => void;
  /** Warna cat untuk tampilan elevasi (pengecatan). */
  catColor?: string;
  /** Jumlah lapis cat untuk tampilan elevasi (1–3). */
  coats?: number;
};

type View = '2d' | 'iso' | 'elevasi';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const WARNA = {
  orange: '#F97316',
  dark: '#1F2937',
  body: '#374151',
  muted: '#6B7280',
  grid: '#E5E7EB',
  edge: '#9CA3AF',
  putih: '#FFFFFF',
};

const UKURAN_KERAMIK = [0.4, 0.6, 0.8];

function titik(x: number, y: number): string {
  return `${x.toFixed(1)},${y.toFixed(1)}`;
}

function jepit(n: number): number {
  return Math.min(50, Math.max(0.5, Math.round(n * 2) / 2));
}

/** Jumlah keping keramik utuh & terpotong untuk lantai p × l. */
function hitungKeping(p: number, l: number, tile: number) {
  const eps = 1e-9;
  const cols = Math.ceil(p / tile - eps);
  const rows = Math.ceil(l / tile - eps);
  const fullCols = Math.floor(p / tile + eps);
  const fullRows = Math.floor(l / tile + eps);
  const utuh = fullCols * fullRows;
  return { cols, rows, utuh, potong: Math.max(0, cols * rows - utuh) };
}

/* ------------------------------------------------------------------ */
/* Mode 2D: denah persegi panjang proporsional p × l                    */
/* ------------------------------------------------------------------ */

type DragState = {
  field: 'p' | 'l';
  startX: number;
  startY: number;
  startVal: number;
  s: number;
};

function Plan2D({
  result,
  titleId,
  tile,
  onResize,
}: {
  result: CalculationResult;
  titleId: string;
  tile: number;
  onResize?: Props['onResize'];
}) {
  const { p, l } = result.dimensions;
  const b = result.breakdown;
  const isLantai = result.job_type === 'keramik_lantai';
  const arrowId = `${titleId}-arrow`;
  const clipId = `${titleId}-clip`;
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<DragState | null>(null);
  const [menyeret, setMenyeret] = useState<'p' | 'l' | null>(null);

  const ratio = p / l;
  const effP = ratio > 4 ? l * 4 : p;
  const effL = ratio < 0.25 ? p * 4 : l;
  const tidakProporsional = effP !== p || effL !== l;

  const MAX_W = 220;
  const MAX_H = 160;
  const s = Math.min(MAX_W / effP, MAX_H / effL);
  const w = effP * s;
  const h = effL * s;
  const cx = 180;
  const cy = 136;
  const x0 = cx - w / 2;
  const y0 = cy - h / 2;
  const x1 = x0 + w;
  const y1 = y0 + h;

  const vGrid: number[] = [];
  for (let i = 1; i * s < w - 0.5; i++) vGrid.push(x0 + i * s);
  const hGrid: number[] = [];
  for (let i = 1; i * s < h - 0.5; i++) hGrid.push(y0 + i * s);

  // Grid keramik aktual (termasuk potongan pinggir) bila pekerjaan lantai.
  const vTile: number[] = [];
  const hTile: number[] = [];
  if (isLantai) {
    for (let m = tile; m < p - 1e-6; m += tile) vTile.push(x0 + m * s);
    for (let m = tile; m < l - 1e-6; m += tile) hTile.push(y0 + m * s);
  }

  function posisiBukaan(jumlah: number, lebarM: number) {
    const out: { x: number; w: number }[] = [];
    if (jumlah <= 0) return out;
    const dW = Math.min(lebarM * s, w * 0.32);
    for (let i = 0; i < jumlah; i++) {
      const tengah = x0 + (w * (i + 1)) / (jumlah + 1);
      const gx = Math.min(Math.max(tengah - dW / 2, x0 + 3), Math.max(x0 + 3, x1 - dW - 3));
      out.push({ x: gx, w: dW });
    }
    return out;
  }

  const pintu = b.kind === 'dinding' ? posisiBukaan(b.pintu, 0.9) : [];
  const jendela = b.kind === 'dinding' ? posisiBukaan(b.jendela, 1.2) : [];

  const yd = y0 - 15;
  const xd = x1 + 15;

  // Drag garis dimensi: geser kanan untuk p, geser bawah untuk l. Snap 0,5 m.
  function mulaiSeret(e: ReactPointerEvent<SVGCircleElement>, field: 'p' | 'l') {
    if (!onResize) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      field,
      startX: e.clientX,
      startY: e.clientY,
      startVal: field === 'p' ? p : l,
      s,
    };
    setMenyeret(field);
  }

  function geser(e: ReactPointerEvent<SVGSVGElement>) {
    const d = drag.current;
    if (!d || !svgRef.current) return;
    const r = svgRef.current.getBoundingClientRect();
    if (r.width === 0) return;
    const skala = 360 / r.width; // satuan SVG per piksel layar
    const dx = (e.clientX - d.startX) * skala;
    const dy = (e.clientY - d.startY) * skala;
    const nilai = jepit(d.field === 'p' ? d.startVal + dx / d.s : d.startVal + dy / d.s);
    onResize?.(d.field === 'p' ? { p: nilai } : { l: nilai });
  }

  function lepas() {
    drag.current = null;
    setMenyeret(null);
  }

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 360 300"
      className="h-full w-full touch-none"
      role="img"
      aria-labelledby={titleId}
      onPointerMove={geser}
      onPointerUp={lepas}
      onPointerCancel={lepas}
    >
      <title id={titleId}>
        {`Denah ruangan ${formatQty(p)} × ${formatQty(l)} meter, luas lantai ${formatQty(p * l)} meter persegi`}
      </title>
      <defs>
        <marker
          id={arrowId}
          viewBox="0 0 8 8"
          refX="4"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          markerUnits="userSpaceOnUse"
          orient="auto-start-reverse"
        >
          <path d="M0,0 L8,4 L0,8 z" fill={WARNA.muted} />
        </marker>
        <clipPath id={clipId}>
          <rect x={x0} y={y0} width={w} height={h} />
        </clipPath>
      </defs>

      {/* Isi ruangan + grid 1 m (+ grid keramik) */}
      <g clipPath={`url(#${clipId})`}>
        <rect x={x0} y={y0} width={w} height={h} fill={WARNA.orange} fillOpacity={0.1} />
        {vGrid.map((x) => (
          <line key={`v${x}`} x1={x} y1={y0} x2={x} y2={y1} stroke={WARNA.grid} strokeWidth={1} />
        ))}
        {hGrid.map((y) => (
          <line key={`h${y}`} x1={x0} y1={y} x2={x1} y2={y} stroke={WARNA.grid} strokeWidth={1} />
        ))}
        {vTile.map((x, i) => (
          <line
            key={`vt${i}`}
            x1={x}
            y1={y0}
            x2={x}
            y2={y1}
            stroke={WARNA.edge}
            strokeOpacity={0.55}
            strokeWidth={0.7}
          />
        ))}
        {hTile.map((y, i) => (
          <line
            key={`ht${i}`}
            x1={x0}
            y1={y}
            x2={x1}
            y2={y}
            stroke={WARNA.edge}
            strokeOpacity={0.55}
            strokeWidth={0.7}
          />
        ))}
      </g>
      <rect
        x={x0}
        y={y0}
        width={w}
        height={h}
        fill="none"
        stroke={WARNA.orange}
        strokeWidth={2}
        pathLength={1}
        className="draft-line"
      />

      {/* Jendela */}
      {jendela.map((j, i) => (
        <g key={`j${i}`}>
          <line x1={j.x} y1={y0} x2={j.x + j.w} y2={y0} stroke={WARNA.putih} strokeWidth={4} />
          <line
            x1={j.x}
            y1={y0}
            x2={j.x + j.w}
            y2={y0}
            stroke={WARNA.dark}
            strokeWidth={2.4}
            strokeDasharray="5 3"
          />
        </g>
      ))}

      {/* Pintu */}
      {pintu.map((d, i) => (
        <g key={`p${i}`}>
          <line x1={d.x} y1={y1} x2={d.x + d.w} y2={y1} stroke={WARNA.putih} strokeWidth={4} />
          <path
            d={`M ${d.x} ${y1} L ${d.x} ${y1 - d.w} A ${d.w} ${d.w} 0 0 1 ${d.x + d.w} ${y1}`}
            fill="none"
            stroke={WARNA.orange}
            strokeWidth={1.5}
          />
        </g>
      ))}

      {/* Garis dimensi atas (p) */}
      <line
        x1={x0}
        y1={yd}
        x2={x1}
        y2={yd}
        stroke={menyeret === 'p' ? WARNA.orange : WARNA.muted}
        strokeWidth={menyeret === 'p' ? 2 : 1}
        markerStart={`url(#${arrowId})`}
        markerEnd={`url(#${arrowId})`}
      />
      <line x1={x0} y1={yd} x2={x0} y2={y0} stroke={WARNA.muted} strokeWidth={0.75} />
      <line x1={x1} y1={yd} x2={x1} y2={y0} stroke={WARNA.muted} strokeWidth={0.75} />
      <text
        x={cx}
        y={yd - 6}
        textAnchor="middle"
        fontFamily={MONO}
        fontSize={11}
        fill={WARNA.body}
      >
        {`${formatQty(p)} m`}
      </text>

      {/* Garis dimensi kanan (l) */}
      <line
        x1={xd}
        y1={y0}
        x2={xd}
        y2={y1}
        stroke={menyeret === 'l' ? WARNA.orange : WARNA.muted}
        strokeWidth={menyeret === 'l' ? 2 : 1}
        markerStart={`url(#${arrowId})`}
        markerEnd={`url(#${arrowId})`}
      />
      <line x1={xd} y1={y0} x2={x1} y2={y0} stroke={WARNA.muted} strokeWidth={0.75} />
      <line x1={xd} y1={y1} x2={x1} y2={y1} stroke={WARNA.muted} strokeWidth={0.75} />
      <text
        x={xd + 6}
        y={cy + 4}
        textAnchor="start"
        fontFamily={MONO}
        fontSize={11}
        fill={WARNA.body}
      >
        {`${formatQty(l)} m`}
      </text>

      {/* Label luas di tengah */}
      <text
        x={cx}
        y={isLantai ? cy + 5 : cy}
        textAnchor="middle"
        fontFamily={MONO}
        fontSize={16}
        fontWeight={700}
        fill={WARNA.dark}
      >
        {`${formatQty(p * l)} m²`}
      </text>
      {!isLantai && (
        <>
          <text
            x={cx}
            y={cy + 12}
            textAnchor="middle"
            fontFamily={MONO}
            fontSize={9}
            fill={WARNA.muted}
          >
            luas lantai
          </text>
          <text
            x={cx}
            y={cy + 26}
            textAnchor="middle"
            fontFamily={MONO}
            fontSize={10}
            fill={WARNA.body}
          >
            {`Dinding 4 sisi ${formatQty(b.luas)} m²`}
          </text>
        </>
      )}

      {/* Handle drag garis dimensi */}
      {onResize && (
        <>
          <circle
            cx={x1 + 2}
            cy={yd}
            r={7}
            fill={WARNA.putih}
            stroke={WARNA.orange}
            strokeWidth={2}
            style={{ cursor: 'ew-resize' }}
            onPointerDown={(e) => mulaiSeret(e, 'p')}
          >
            <title>Geser untuk mengubah panjang (snap 0,5 m)</title>
          </circle>
          <circle
            cx={xd}
            cy={y1 + 2}
            r={7}
            fill={WARNA.putih}
            stroke={WARNA.orange}
            strokeWidth={2}
            style={{ cursor: 'ns-resize' }}
            onPointerDown={(e) => mulaiSeret(e, 'l')}
          >
            <title>Geser untuk mengubah lebar (snap 0,5 m)</title>
          </circle>
        </>
      )}

      {tidakProporsional && (
        <text
          x={180}
          y={290}
          textAnchor="middle"
          fontFamily={MONO}
          fontSize={10}
          fill={WARNA.muted}
        >
          Skala tidak proporsional (rasio lebih dari 4:1)
        </text>
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Mode isometrik: proyeksi 30° dari 3 bidang (lantai, dinding A, B)   */
/* ------------------------------------------------------------------ */

function Iso3D({ result, titleId }: { result: CalculationResult; titleId: string }) {
  const { p, l } = result.dimensions;
  const t = result.dimensions.t ?? 2.5;
  const COS = Math.cos(Math.PI / 6);
  const SIN = Math.sin(Math.PI / 6);

  const iso = (x: number, y: number, z: number) => ({
    x: (x - y) * COS,
    y: (x + y) * SIN - z,
  });

  const sudut = [
    iso(0, 0, 0),
    iso(p, 0, 0),
    iso(0, l, 0),
    iso(p, l, 0),
    iso(p, 0, t),
    iso(0, l, t),
    iso(0, 0, t),
  ];
  const minX = Math.min(...sudut.map((q) => q.x));
  const maxX = Math.max(...sudut.map((q) => q.x));
  const minY = Math.min(...sudut.map((q) => q.y));
  const maxY = Math.max(...sudut.map((q) => q.y));

  const W = 360;
  const H = 300;
  const padX = 48;
  const padTop = 24;
  const padBottom = 36;
  const availW = W - padX * 2;
  const availH = H - padTop - padBottom;
  const s = Math.min(availW / (maxX - minX), availH / (maxY - minY));
  const offX = (W - (maxX - minX) * s) / 2 - minX * s;
  const offY = padTop + (availH - (maxY - minY) * s) / 2 - minY * s;

  const P = (x: number, y: number, z: number) => {
    const q = iso(x, y, z);
    return { x: q.x * s + offX, y: q.y * s + offY };
  };

  const polygon = (pts: { x: number; y: number }[]) => pts.map((q) => titik(q.x, q.y)).join(' ');

  const lantai = [P(0, 0, 0), P(p, 0, 0), P(p, l, 0), P(0, l, 0)];
  const dindingA = [P(0, 0, 0), P(p, 0, 0), P(p, 0, t), P(0, 0, t)];
  const dindingB = [P(0, 0, 0), P(0, l, 0), P(0, l, t), P(0, 0, t)];

  const labelP = P(p / 2, l, 0);
  const labelL = P(p, l / 2, 0);
  const labelT = P(p, 0, t / 2);

  return (
    <svg viewBox="0 0 360 300" className="h-full w-full" role="img" aria-labelledby={titleId}>
      <title id={titleId}>
        {`Gambar isometrik ruangan ${formatQty(p)} × ${formatQty(l)} meter, tinggi ${formatQty(t)} meter`}
      </title>

      <polygon points={polygon(lantai)} fill={WARNA.orange} fillOpacity={0.15} />
      <polygon points={polygon(dindingA)} fill={WARNA.orange} fillOpacity={0.08} />
      <polygon points={polygon(dindingB)} fill={WARNA.dark} fillOpacity={0.05} />

      {[lantai, dindingA, dindingB].map((poly, i) => (
        <polygon
          key={i}
          points={polygon(poly)}
          fill="none"
          stroke={WARNA.edge}
          strokeWidth={1.25}
          strokeLinejoin="round"
        />
      ))}

      <text
        x={labelP.x}
        y={labelP.y + 15}
        textAnchor="middle"
        fontFamily={MONO}
        fontSize={10}
        fill={WARNA.muted}
      >
        {`${formatQty(p)} m`}
      </text>
      <text
        x={labelL.x + 10}
        y={labelL.y + 12}
        textAnchor="start"
        fontFamily={MONO}
        fontSize={10}
        fill={WARNA.muted}
      >
        {`${formatQty(l)} m`}
      </text>
      <text
        x={labelT.x + 8}
        y={labelT.y + 4}
        textAnchor="start"
        fontFamily={MONO}
        fontSize={10}
        fill={WARNA.muted}
      >
        {`${formatQty(t)} m`}
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Mode elevasi dinding (pengecatan): tampak depan + lapis cat         */
/* ------------------------------------------------------------------ */

function Elevation({
  result,
  titleId,
  catColor,
  coats,
}: {
  result: CalculationResult;
  titleId: string;
  catColor: string;
  coats: number;
}) {
  const { p, l } = result.dimensions;
  const t = result.dimensions.t ?? 2.5;
  const b = result.breakdown;
  const W = 360;
  const H = 300;
  const maxW = 280;
  const maxH = 190;
  const s = Math.min(maxW / p, maxH / t);
  const w = p * s;
  const h = t * s;
  const x0 = (W - w) / 2;
  const y1 = 236;
  const y0 = y1 - h;
  const opasitas = 0.2 + Math.min(3, Math.max(1, coats)) * 0.22;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-labelledby={titleId}>
      <title id={titleId}>
        {`Elevasi dinding depan ${formatQty(p)} meter × ${formatQty(t)} meter, ${coats} lapis cat`}
      </title>

      {/* Tanah */}
      <line x1={24} y1={y1} x2={W - 24} y2={y1} stroke={WARNA.dark} strokeWidth={1.5} />
      {Array.from({ length: 16 }, (_, i) => (
        <line
          key={i}
          x1={30 + i * 20}
          y1={y1}
          x2={22 + i * 20}
          y2={y1 + 8}
          stroke={WARNA.muted}
          strokeWidth={0.75}
        />
      ))}

      {/* Dinding + lapis cat */}
      <rect x={x0} y={y0} width={w} height={h} fill="#F3F4F6" stroke={WARNA.dark} strokeWidth={1.5} />
      <rect
        x={x0}
        y={y0}
        width={w}
        height={h}
        fill={catColor}
        fillOpacity={opasitas}
        className="transition-[fill-opacity] duration-200 motion-reduce:transition-none"
      />
      {coats >= 2 && (
        <rect
          x={x0 + 6}
          y={y0 + 6}
          width={Math.max(0, w - 12)}
          height={Math.max(0, h - 12)}
          fill="none"
          stroke={WARNA.dark}
          strokeOpacity={0.15}
          strokeDasharray="4 4"
        />
      )}

      {/* Jendela di sisi kiri atas */}
      {Array.from({ length: b.kind === 'dinding' ? b.jendela : 0 }, (_, i) => {
        const jw = Math.min(1.2 * s, w * 0.28);
        const jh = Math.min(1.2 * s, h * 0.35);
        const jx = x0 + w * ((i + 1) / (b.jendela + 1)) - jw / 2;
        const jy = y0 + h * 0.22;
        return (
          <g key={`jw${i}`}>
            <rect x={jx} y={jy} width={jw} height={jh} fill="#BFDBFE" stroke={WARNA.dark} strokeWidth={1.2} />
            <line x1={jx + jw / 2} y1={jy} x2={jx + jw / 2} y2={jy + jh} stroke={WARNA.dark} strokeWidth={0.8} />
            <line x1={jx} y1={jy + jh / 2} x2={jx + jw} y2={jy + jh / 2} stroke={WARNA.dark} strokeWidth={0.8} />
          </g>
        );
      })}

      {/* Pintu di tengah bawah */}
      {Array.from({ length: b.kind === 'dinding' ? b.pintu : 0 }, (_, i) => {
        const dw = Math.min(0.9 * s, w * 0.26);
        const dh = Math.min(2 * s, h * 0.8);
        const dx = x0 + w * ((i + 1) / (b.pintu + 1)) - dw / 2;
        return (
          <rect
            key={`pt${i}`}
            x={dx}
            y={y1 - dh}
            width={dw}
            height={dh}
            fill="#E7E5E4"
            stroke={WARNA.dark}
            strokeWidth={1.2}
          />
        );
      })}

      {/* Garis dimensi */}
      <line x1={x0} y1={y1 + 26} x2={x0 + w} y2={y1 + 26} stroke={WARNA.muted} strokeWidth={1} />
      <text x={x0 + w / 2} y={y1 + 42} textAnchor="middle" fontFamily={MONO} fontSize={11} fill={WARNA.body}>
        {`${formatQty(p)} m`}
      </text>
      <line x1={x0 - 16} y1={y0} x2={x0 - 16} y2={y1} stroke={WARNA.muted} strokeWidth={1} />
      <text
        x={x0 - 22}
        y={y0 + h / 2}
        textAnchor="middle"
        fontFamily={MONO}
        fontSize={11}
        fill={WARNA.body}
        transform={`rotate(-90 ${x0 - 22} ${y0 + h / 2})`}
      >
        {`${formatQty(t)} m`}
      </text>

      <text x={180} y={22} textAnchor="middle" fontFamily={MONO} fontSize={11} fill={WARNA.muted}>
        {`Tampak depan · ${coats} lapis cat · keliling ruangan ${formatQty(2 * (p + l))} m`}
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Multi-bidang: denah gabungan + isometrik gabungan (1–4 bidang)       */
/* ------------------------------------------------------------------ */

function MultiPlan2D({ result, titleId }: { result: CalculationResult; titleId: string }) {
  const areas = result.areas;
  const gap = 16;
  const totalP = areas.reduce((s, a) => s + a.p, 0);
  const maxL = Math.max(...areas.map((a) => a.l));
  const s = Math.min((320 - gap * (areas.length - 1)) / totalP, 130 / maxL);
  const totalW = totalP * s + gap * (areas.length - 1);
  let x = (360 - totalW) / 2;
  const y1 = 226;
  const dinding = result.job_type !== 'keramik_lantai';

  return (
    <svg viewBox="0 0 360 300" className="h-full w-full" role="img" aria-labelledby={titleId}>
      <title id={titleId}>
        {`Denah gabungan ${areas.length} bidang: ${areas
          .map((a) => `${a.label} ${formatQty(a.p)} × ${formatQty(a.l)} meter`)
          .join(', ')}`}
      </title>
      <text x={180} y={22} textAnchor="middle" fontFamily={MONO} fontSize={11} fill={WARNA.muted}>
        {`${areas.length} bidang · total ${formatQty(result.area)} m²`}
      </text>
      {areas.map((a, i) => {
        const w = Math.max(18, a.p * s);
        const h = Math.max(18, a.l * s);
        const y0 = y1 - h;
        const cx = x + w / 2;
        const el = (
          <g key={a.id}>
            <rect
              x={x}
              y={y0}
              width={w}
              height={h}
              fill={WARNA.orange}
              fillOpacity={0.1}
              stroke={WARNA.orange}
              strokeWidth={2}
              pathLength={1}
              className="draft-line"
            />
            <text x={cx} y={y0 + h / 2 - 2} textAnchor="middle" fontFamily={MONO} fontSize={9} fontWeight={700} fill={WARNA.dark}>
              {`${i + 1}. ${a.label}`.slice(0, 16)}
            </text>
            <text x={cx} y={y0 + h / 2 + 10} textAnchor="middle" fontFamily={MONO} fontSize={9} fill={WARNA.body}>
              {`${formatQty(a.luas)} m²`}
            </text>
            <text x={cx} y={y1 + 14} textAnchor="middle" fontFamily={MONO} fontSize={9} fill={WARNA.body}>
              {`${formatQty(a.p)} × ${formatQty(a.l)} m`}
            </text>
            {dinding && (
              <text x={cx} y={y1 + 26} textAnchor="middle" fontFamily={MONO} fontSize={8} fill={WARNA.muted}>
                {`t ${formatQty(a.t)} m`}
              </text>
            )}
          </g>
        );
        x += w + gap;
        return el;
      })}
    </svg>
  );
}

function MultiIso({ result, titleId }: { result: CalculationResult; titleId: string }) {
  const areas = result.areas;
  const COS = Math.cos(Math.PI / 6);
  const SIN = Math.sin(Math.PI / 6);
  const iso = (x: number, y: number, z: number) => ({ x: (x - y) * COS, y: (x + y) * SIN - z });

  const data = areas.map((a) => {
    const t = a.t;
    const pts = [
      iso(0, 0, 0),
      iso(a.p, 0, 0),
      iso(0, a.l, 0),
      iso(a.p, a.l, 0),
      iso(a.p, 0, t),
      iso(0, a.l, t),
      iso(0, 0, t),
    ];
    const minX = Math.min(...pts.map((q) => q.x));
    const maxX = Math.max(...pts.map((q) => q.x));
    const minY = Math.min(...pts.map((q) => q.y));
    const maxY = Math.max(...pts.map((q) => q.y));
    return { a, iso, pts, minX, maxX, minY, maxY, w: maxX - minX, h: maxY - minY };
  });

  const gap = 14;
  const totalW = data.reduce((s, d) => s + d.w, 0);
  const maxH = Math.max(...data.map((d) => d.h));
  const s = Math.min((340 - gap * (areas.length - 1)) / totalW, 190 / maxH);
  const startX = (360 - (totalW * s + gap * (areas.length - 1))) / 2;
  const tengahY = 150;
  let cursor = startX;
  const poly = (pts: { x: number; y: number }[]) => pts.map((q) => titik(q.x, q.y)).join(' ');

  return (
    <svg viewBox="0 0 360 300" className="h-full w-full" role="img" aria-labelledby={titleId}>
      <title id={titleId}>{`Gambar isometrik gabungan ${areas.length} bidang`}</title>
      {data.map((d) => {
        const offX = cursor - d.minX * s;
        const offY = tengahY - (d.h * s) / 2 - d.minY * s;
        const P = (q: { x: number; y: number }) => ({ x: q.x * s + offX, y: q.y * s + offY });
        const lantai = [d.pts[0], d.pts[1], d.pts[3], d.pts[2]].map(P);
        const dindingA = [d.pts[0], d.pts[1], d.pts[4], d.pts[6]].map(P);
        const dindingB = [d.pts[0], d.pts[2], d.pts[5], d.pts[6]].map(P);
        const cx = P(iso(d.a.p / 2, d.a.l / 2, 0)).x;
        const labelY = tengahY + 52;
        cursor += d.w * s + gap;
        return (
          <g key={d.a.id}>
            <polygon points={poly(lantai)} fill={WARNA.orange} fillOpacity={0.15} />
            <polygon points={poly(dindingA)} fill={WARNA.orange} fillOpacity={0.08} />
            <polygon points={poly(dindingB)} fill={WARNA.dark} fillOpacity={0.05} />
            {[lantai, dindingA, dindingB].map((p, i) => (
              <polygon
                key={i}
                points={poly(p)}
                fill="none"
                stroke={WARNA.edge}
                strokeWidth={1.25}
                strokeLinejoin="round"
              />
            ))}
            <text x={cx} y={labelY} textAnchor="middle" fontFamily={MONO} fontSize={9} fontWeight={700} fill={WARNA.dark}>
              {d.a.label.slice(0, 14)}
            </text>
            <text x={cx} y={labelY + 12} textAnchor="middle" fontFamily={MONO} fontSize={9} fill={WARNA.body}>
              {`${formatQty(d.a.p)}×${formatQty(d.a.l)} m`}
            </text>
          </g>
        );
      })}
      <text x={180} y={24} textAnchor="middle" fontFamily={MONO} fontSize={11} fill={WARNA.muted}>
        {`Isometrik ${areas.length} bidang · total ${formatQty(result.area)} m²`}
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Komponen utama                                                      */
/* ------------------------------------------------------------------ */

function tombolCls(active: boolean): string {
  return active
    ? 'inline-flex min-h-[44px] items-center rounded-lg bg-dark px-3 py-2 text-xs font-semibold text-white'
    : 'inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-xs font-medium text-body hover:text-dark';
}

export default function RoomPlanSvg({
  result,
  onResize,
  catColor = '#BFDBFE',
  coats = 2,
}: Props) {
  const [view, setView] = useState<View>('2d');
  const [tile, setTile] = useState(0.4);
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const bisaElevasi = result.job_type === 'pengecatan';
  const isLantai = result.job_type === 'keramik_lantai';
  const keping = result.areas.reduce(
    (acc, a) => {
      const k = hitungKeping(a.p, a.l, tile);
      return { cols: 0, rows: 0, utuh: acc.utuh + k.utuh, potong: acc.potong + k.potong };
    },
    { utuh: 0, potong: 0 }
  );

  return (
    <section className="no-print rounded-lg border border-line bg-white p-4" aria-label="Denah ruangan">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs uppercase tracking-wide text-muted">Denah ruangan</p>
        <div
          role="group"
          aria-label="Tampilan denah"
          className="inline-flex flex-wrap rounded-lg border border-line bg-background p-0.5"
        >
          <button type="button" aria-pressed={view === '2d'} onClick={() => setView('2d')} className={tombolCls(view === '2d')}>
            2D
          </button>
          <button type="button" aria-pressed={view === 'iso'} onClick={() => setView('iso')} className={tombolCls(view === 'iso')}>
            Isometrik
          </button>
          {bisaElevasi && (
            <button
              type="button"
              aria-pressed={view === 'elevasi'}
              onClick={() => setView('elevasi')}
              className={tombolCls(view === 'elevasi')}
            >
              Elevasi
            </button>
          )}
        </div>
      </div>

      {isLantai && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wide text-muted">Ukuran keping</span>
          {UKURAN_KERAMIK.map((u) => (
            <button
              key={u}
              type="button"
              aria-pressed={tile === u}
              onClick={() => setTile(u)}
              className={`inline-flex min-h-[44px] items-center rounded-lg border px-2.5 font-mono text-xs ${
                tile === u
                  ? 'border-dark bg-dark text-white'
                  : 'border-line bg-white text-body hover:border-dark'
              }`}
            >
              {Math.round(u * 100)}×{Math.round(u * 100)}
            </button>
          ))}
        </div>
      )}

      <div key={`${result.job_type}-${view}`} className="step-enter relative mt-2 aspect-[6/5] w-full">
        <div
          className={`absolute inset-0 transition-opacity duration-200 motion-reduce:transition-none ${
            view === '2d' ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
          aria-hidden={view !== '2d'}
        >
          {result.jumlah_bidang > 1 ? (
            <MultiPlan2D result={result} titleId={`${baseId}-2d`} />
          ) : (
            <Plan2D result={result} titleId={`${baseId}-2d`} tile={tile} onResize={onResize} />
          )}
        </div>
        <div
          className={`absolute inset-0 transition-opacity duration-200 motion-reduce:transition-none ${
            view === 'iso' ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
          aria-hidden={view !== 'iso'}
        >
          {result.jumlah_bidang > 1 ? (
            <MultiIso result={result} titleId={`${baseId}-iso`} />
          ) : (
            <Iso3D result={result} titleId={`${baseId}-iso`} />
          )}
        </div>
        {bisaElevasi && (
          <div
            className={`absolute inset-0 transition-opacity duration-200 motion-reduce:transition-none ${
              view === 'elevasi' ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
            aria-hidden={view !== 'elevasi'}
          >
            <Elevation result={result} titleId={`${baseId}-elev`} catColor={catColor} coats={coats} />
          </div>
        )}
      </div>

      <p className="mt-2 text-center font-mono text-[11px] text-muted">
        {view === '2d' && onResize
          ? 'Skala 1:100 · grid 1 m · geser bulatan oranye untuk ubah ukuran'
          : view === '2d'
            ? 'Skala 1:100 · grid 1 m'
            : view === 'iso'
              ? 'Ilustrasi isometrik 30° · satuan meter'
              : 'Tampak depan dinding · satuan meter'}
      </p>
      {isLantai && (
        <p className="mt-1 text-center font-mono text-[11px] text-body" role="status">
          Keping {Math.round(tile * 100)}×{Math.round(tile * 100)}: {keping.utuh} utuh · {keping.potong}{' '}
          terpotong
        </p>
      )}
    </section>
  );
}
