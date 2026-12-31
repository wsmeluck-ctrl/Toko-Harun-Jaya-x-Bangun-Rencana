import { useEffect, useState } from 'react';
import { FileText, Info, ShieldCheck } from 'lucide-react';
import { formulas as formulaRegistry } from '@/formulas/registry';
import { fetchFormulas } from '@/services';
import { useStore } from '@/services/store';
import type { Formula } from '@/formulas/registry';

/** Tanggal daftar harga diberikan toko */
export const TANGGAL_HARGA = '20 Desember 2026';

export const LANGKAH_FLOW = [
  { no: '1', judul: 'Bahasa alami user', isi: 'Cerita ukuran dari pelanggan.' },
  { no: '2', judul: 'AI ekstrak niat', isi: 'Hanya membaca jenis pekerjaan dan angka ukuran.' },
  { no: '3', judul: 'JavaScript hitung', isi: 'Engine deterministik menghitung material dan biaya.' },
  { no: '4', judul: 'SVG visual', isi: 'Denah, isometrik, dan pola material digambar.' },
  { no: '5', judul: 'WhatsApp ke toko', isi: 'Daftar belanja dikirim untuk konfirmasi.' },
] as const;

const PESAN_FLOW = [
  'Bahasa alami user',
  'AI ekstrak niat',
  'JavaScript hitung deterministik',
  'SVG visual',
  'WhatsApp ke toko',
];

export function AlurKerjaSvg() {
  const W = 900;
  const H = 150;
  const kotakW = 150;
  const kotakH = 62;
  const gap = (W - 40 - kotakW * 5) / 4;
  const y = 34;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-labelledby="alur-transparansi-title alur-transparansi-desc"
    >
      <title id="alur-transparansi-title">
        Alur kerja BangunRencana dari cerita pelanggan sampai WhatsApp toko
      </title>
      <desc id="alur-transparansi-desc">
        Lima langkah berurutan: bahasa alami user, AI ekstrak niat, JavaScript hitung
        deterministik, SVG visual, lalu WhatsApp ke toko. AI tidak menghitung harga.
      </desc>
      <defs>
        <marker
          id="alur-arrow"
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0,0 L8,4 L0,8 z" fill="#1F2937" />
        </marker>
      </defs>
      {PESAN_FLOW.map((teks, i) => {
        const x = 20 + i * (kotakW + gap);
        const kata = teks.split(' ');
        const baris: string[] = [];
        let now = '';
        for (const k of kata) {
          if ((now + ' ' + k).trim().length > 17) {
            baris.push(now.trim());
            now = k;
          } else {
            now = `${now} ${k}`;
          }
        }
        if (now.trim()) baris.push(now.trim());
        return (
          <g key={teks}>
            <rect
              x={x}
              y={y}
              width={kotakW}
              height={kotakH}
              rx="8"
              fill={i === 2 ? '#FFF7ED' : '#FFFFFF'}
              stroke={i === 2 ? '#F97316' : '#D6D3CD'}
              strokeWidth={i === 2 ? 2 : 1.2}
            />
            <text
              x={x + kotakW / 2}
              y={y - 10}
              textAnchor="middle"
              fontFamily="ui-monospace, Menlo, monospace"
              fontSize="11"
              fill="#6B7280"
            >
              {`0${i + 1}`}
            </text>
            {baris.map((b, bi) => (
              <text
                key={b}
                x={x + kotakW / 2}
                y={y + kotakH / 2 - (baris.length - 1) * 8 + bi * 16 + 4}
                textAnchor="middle"
                fontFamily="Inter, Arial, sans-serif"
                fontSize="12"
                fontWeight={i === 2 ? 700 : 500}
                fill="#1F2937"
              >
                {b}
              </text>
            ))}
            {i < PESAN_FLOW.length - 1 && (
              <line
                x1={x + kotakW + 4}
                y1={y + kotakH / 2}
                x2={x + kotakW + gap - 6}
                y2={y + kotakH / 2}
                stroke="#1F2937"
                strokeWidth="1.5"
                markerEnd="url(#alur-arrow)"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function TransparencyPanel() {
  const store = useStore();
  const [daftar, setDaftar] = useState<Formula[]>(formulaRegistry);
  const jumlahValid = daftar.filter((f) => f.validation_status === 'validated').length;

  useEffect(() => {
    let aktif = true;
    fetchFormulas()
      .then((f) => {
        if (aktif && f.length > 0) setDaftar(f);
      })
      .catch(() => {
        // Tetap pakai registry lokal.
      });
    return () => {
      aktif = false;
    };
  }, []);

  return (
    <section
      className="no-print rounded-lg border border-line bg-white p-5 sm:p-6"
      aria-labelledby="judul-transparansi"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-background">
          <ShieldCheck className="h-5 w-5 text-primary-600" aria-hidden="true" />
        </span>
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            Panel transparansi
          </p>
          <h2 id="judul-transparansi" className="mt-1 text-xl font-bold">
            AI membaca cerita. JavaScript yang menghitung.
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            {store.name} memakai alur ini supaya angka bisa dicek ulang. AI tidak pernah
            menentukan jumlah material atau harga.
          </p>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <div className="min-w-[640px]">
          <AlurKerjaSvg />
        </div>
      </div>
      <ol className="mt-4 grid gap-2 sm:grid-cols-5">
        {LANGKAH_FLOW.map((l) => (
          <li key={l.no} className="rounded-lg border border-line bg-background p-2.5">
            <p className="font-mono text-[10px] text-muted">{l.no}</p>
            <p className="text-xs font-semibold text-dark">{l.judul}</p>
            <p className="mt-0.5 text-[11px] text-body">{l.isi}</p>
          </li>
        ))}
      </ol>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-line bg-background p-4">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary-600" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-dark">
              Daftar rumus ({daftar.length})
            </h3>
          </div>
          <ul className="mt-3 space-y-2">
            {daftar.map((f) => {
              const isValidated = f.validation_status === 'validated';
              return (
                <li
                  key={`${f.job_type}-${f.material_id}-${f.varian ?? 'merah'}`}
                  className="rounded-lg border border-line bg-white p-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-dark">{f.name}</span>
                    <span
                      className={
                        isValidated
                          ? 'rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-emerald-900'
                          : 'rounded-lg border border-orange-200 bg-orange-50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-dark'
                      }
                    >
                      {isValidated ? 'sudah divalidasi' : 'belum dicek tukang'}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-body">{f.expression}</p>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-[11px] text-muted">
            {jumlahValid} dari {daftar.length} rumus sudah divalidasi.
            {jumlahValid < daftar.length && ' Sisanya masih perlu dicek tukang.'}
          </p>
        </div>

        <div className="rounded-lg border border-line bg-background p-4">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-primary-600" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-dark">Dari mana harganya?</h3>
          </div>
          <p className="mt-2 text-sm text-body">
            Harga satuan berasal dari {store.name}, berlaku per {TANGGAL_HARGA}. Harga dan
            stok bisa berubah sewaktu-waktu.
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-body">
            <li>AI tidak menghitung harga dan tidak mengarang angka.</li>
            <li>Total = jumlah material × harga satuan tier (Hemat/Standar/Premium).</li>
            <li>Jumlah material adalah estimasi; kebutuhan di lapangan bisa berbeda.</li>
            <li>Ongkir masih estimasi.</li>
          </ul>
          <p className="mt-3 rounded-lg border border-line bg-white p-3 font-mono text-[11px] text-body">
            Harga per {TANGGAL_HARGA}. Konfirmasi stok dan harga terbaru via WhatsApp{' '}
            {store.name}.
          </p>
        </div>
      </div>
    </section>
  );
}