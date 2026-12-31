import { useStore } from '@/services/store';

export default function StoreSketch() {
  const store = useStore();
  return (
    <svg viewBox="0 0 260 120" className="h-auto w-full" role="img" aria-labelledby="store-sketch-title">
      <title id="store-sketch-title">Sketsa toko {store.name}</title>
      <rect width="260" height="120" fill="#F6F4EE" />
      {/* jalan */}
      <rect x="0" y="92" width="260" height="28" fill="#E7E3DA" />
      <line x1="0" y1="106" x2="260" y2="106" stroke="#9CA3AF" strokeWidth="1" strokeDasharray="8 6" />
      {/* toko */}
      <rect x="62" y="46" width="136" height="46" fill="#fff" stroke="#1F2937" strokeWidth="1.5" />
      <polygon points="54,46 130,18 206,46" fill="#F97316" stroke="#1F2937" strokeWidth="1.5" />
      <rect x="84" y="58" width="28" height="22" fill="#BFDBFE" stroke="#1F2937" strokeWidth="1" />
      <rect x="148" y="58" width="28" height="22" fill="#BFDBFE" stroke="#1F2937" strokeWidth="1" />
      <rect x="118" y="64" width="24" height="28" fill="#E7E3DA" stroke="#1F2937" strokeWidth="1" />
      {/* papan nama di bawah atap, di atas pintu */}
      <rect x="74" y="48" width="112" height="12" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1" />
      <text x="130" y="57" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="8" fill="#1F2937">
        {store.name}
      </text>
      <text x="130" y="112" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="8" fill="#6B7280">
        Jl. Jatinom KM 1 → arah Klaten
      </text>
    </svg>
  );
}
