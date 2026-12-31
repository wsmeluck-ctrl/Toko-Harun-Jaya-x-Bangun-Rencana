import { useId, useState } from 'react';
import type { JobType } from '@/types';

type Lapisan = {
  nama: string;
  tebal: string;
  catatan: string;
  warna: string;
};

const lapisanLantai: Lapisan[] = [
  { nama: 'Tanah padat', tebal: '± 10 cm dipadatkan', catatan: 'Dasar harus rata dan padat sebelum pasir.', warna: '#8B7355' },
  { nama: 'Pasir urug', tebal: '5–10 cm', catatan: 'Mencegah air tanah naik ke cor.', warna: '#D6C38A' },
  { nama: 'Cor beton', tebal: '7–8 cm', catatan: 'Campuran 1:2:3, mutu setara K-225.', warna: '#9CA3AF' },
  { nama: 'Perekat keramik', tebal: '± 1 cm', catatan: '0,1 sak per m² (draft).', warna: '#E5E7EB' },
  { nama: 'Keramik', tebal: '40×40 cm (1 dus = 1,44 m²)', catatan: 'Waste 5% buat potongan pinggir.', warna: '#F97316' },
];

const lapisanDinding: Lapisan[] = [
  { nama: 'Susunan bata', tebal: '70 bata/m² · adukan 1:4', catatan: 'Waste 5% buat pecah.', warna: '#C2410C' },
  { nama: 'Plester + aci', tebal: '± 1,5 cm', catatan: 'Meratakan permukaan dinding.', warna: '#D1D5DB' },
  { nama: 'Cat', tebal: '2 lapis', catatan: 'Coverage 10 m²/L, 1 kaleng ≈ 35 m² per lapis.', warna: '#3B82F6' },
];

const judul: Partial<Record<JobType, string>> = {
  keramik_lantai: 'Potongan lantai',
  pasangan_bata: 'Potongan dinding',
  pengecatan: 'Potongan dinding',
};

/** Anatomi konstruksi: lapisan bertumpuk SVG yang bisa di-hover/diklik. */
export default function CrossSection({ jobType }: { jobType: JobType }) {
  const layers = jobType === 'keramik_lantai' ? lapisanLantai : lapisanDinding;
  const [aktif, setAktif] = useState<number | null>(null);
  const base = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const titleId = `${base}-title`;

  // Setiap lapisan digambar sebagai lapisan miring 3D sederhana (depan + atas).
  const W = 320;
  const H = 46;
  const skew = 16;
  const total = H * layers.length;

  return (
    <section className="no-print rounded-lg border border-line bg-white p-4" aria-labelledby={titleId}>
      <p className="font-mono text-xs uppercase tracking-wide text-muted">Anatomi konstruksi</p>
      <h3 id={titleId} className="mt-1 text-sm font-semibold text-dark">
        {judul[jobType] ?? 'Potongan lapisan'}
      </h3>

      <div className="mt-3 grid gap-4 md:grid-cols-2 md:items-start">
        <svg
          viewBox={`0 0 ${W + skew} ${total + skew}`}
          className="h-auto w-full"
          role="img"
          aria-label={`Lapisan dari bawah ke atas: ${layers.map((l) => l.nama).join(', ')}`}
        >
          {layers.map((lap, i) => {
            const y = total - (i + 1) * H;
            const dipilih = aktif === i;
            const redup = aktif !== null && !dipilih;
            return (
              <g
                key={lap.nama}
                onMouseEnter={() => setAktif(i)}
                onMouseLeave={() => setAktif(null)}
                onClick={() => setAktif(dipilih ? null : i)}
                style={{ cursor: 'pointer', opacity: redup ? 0.4 : 1 }}
              >
                {/* sisi atas */}
                <polygon
                  points={`${skew},${y} ${W + skew},${y} ${W},${y - skew + 4} ${4},${y - skew + 4}`}
                  fill={lap.warna}
                  fillOpacity={0.35}
                  stroke="#1F2937"
                  strokeWidth={0.7}
                />
                <rect
                  x={0}
                  y={y}
                  width={W}
                  height={H}
                  fill={lap.warna}
                  fillOpacity={dipilih ? 0.85 : 0.55}
                  stroke={dipilih ? '#F97316' : '#1F2937'}
                  strokeWidth={dipilih ? 2 : 1}
                />
                <text
                  x={10}
                  y={y + H / 2 + 4}
                  fontFamily="ui-monospace, Menlo, Consolas, monospace"
                  fontSize={11}
                  fontWeight={700}
                  fill="#1F2937"
                >
                  {`${i + 1}. ${lap.nama}`}
                </text>
              </g>
            );
          })}
        </svg>

        <div>
          {aktif !== null ? (
            <div className="rounded-lg border border-orange-200 bg-orange-50 p-3">
              <p className="font-mono text-xs uppercase tracking-wide text-dark">
                Lapisan {aktif + 1}
              </p>
              <p className="mt-1 text-sm font-semibold text-dark">{layers[aktif].nama}</p>
              <p className="mt-0.5 font-mono text-xs text-body">{layers[aktif].tebal}</p>
              <p className="mt-2 text-xs text-muted">{layers[aktif].catatan}</p>
            </div>
          ) : (
            <p className="text-xs text-muted">
              Arahkan kursor atau klik lapisan untuk melihat tebal dan asumsinya.
            </p>
          )}

          <ol className="mt-3 space-y-1.5 text-xs text-body">
            {layers.map((l, i) => (
              <li key={l.nama} className="flex items-start gap-2">
                <span className="font-mono text-dark">{`(${i + 1})`}</span>
                <span>
                  <span className="font-medium text-dark">{l.nama}</span> — {l.tebal}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-3 font-mono text-[11px] text-muted">
            {layers.length} lapisan. Tebal dan koefisien masih draft, belum divalidasi tukang.
          </p>
        </div>
      </div>
    </section>
  );
}
