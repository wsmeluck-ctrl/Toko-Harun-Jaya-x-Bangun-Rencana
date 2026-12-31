import { PenLine } from 'lucide-react';

/** Panduan mengukur singkat dengan sketsa SVG. */
export default function MeasuringGuide() {
  return (
    <details className="rounded-lg border border-line bg-background p-3">
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-2 text-sm font-medium text-dark [&::-webkit-details-marker]:hidden">
        <PenLine className="h-4 w-4 text-primary-600" aria-hidden="true" />
        Panduan mengukur cepat
      </summary>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <ol className="list-decimal space-y-2 pl-5 text-xs text-body">
          <li>
            <strong className="text-dark">Panjang:</strong> ukur sisi terpanjang lantai atau
            ruangan. Tulis dalam meter.
          </li>
          <li>
            <strong className="text-dark">Lebar:</strong> ukur sisi yang tegak lurus panjang.
          </li>
          <li>
            <strong className="text-dark">Tinggi:</strong> ukur dari lantai ke plafon. Standar
            2,5 m. Untuk keramik, tinggi tidak perlu.
          </li>
          <li>
            <strong className="text-dark">Bukaan:</strong> hitung jumlah pintu dan jendela.
            Tidak perlu ukur detail.
          </li>
        </ol>
        <svg
          viewBox="0 0 240 140"
          className="h-auto w-full"
          role="img"
          aria-labelledby="panduan-ukur-title"
        >
          <title id="panduan-ukur-title">
            Sketsa ruangan dengan panah panjang, lebar, dan tinggi
          </title>
          <rect x="40" y="30" width="160" height="80" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.5" />
          <line x1="40" y1="122" x2="200" y2="122" stroke="#F97316" strokeWidth="1.5" />
          <text x="120" y="136" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="10" fill="#374151">
            panjang
          </text>
          <line x1="214" y1="30" x2="214" y2="110" stroke="#F97316" strokeWidth="1.5" />
          <text x="226" y="74" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="10" fill="#374151" transform="rotate(90 226 74)">
            lebar
          </text>
          <line x1="24" y1="30" x2="24" y2="110" stroke="#6B7280" strokeWidth="1.5" />
          <text x="12" y="74" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="10" fill="#374151" transform="rotate(-90 12 74)">
            tinggi
          </text>
          <rect x="80" y="88" width="24" height="22" fill="#FFF7ED" stroke="#F97316" strokeWidth="1" />
          <text x="92" y="80" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="9" fill="#374151">
            pintu
          </text>
          <rect x="150" y="30" width="30" height="16" fill="#BFDBFE" stroke="#1F2937" strokeWidth="1" />
          <text x="165" y="60" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="9" fill="#374151">
            jendela
          </text>
        </svg>
      </div>
    </details>
  );
}
