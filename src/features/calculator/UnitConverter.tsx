import { useState } from 'react';
import { Ruler } from 'lucide-react';
import { formatQty } from '@/utils/format';

/** Alat bantu cepat: ubah sentimeter ↔ meter. */
export default function UnitConverter() {
  const [cm, setCm] = useState('');
  const [m, setM] = useState('');

  function dariCm(teks: string) {
    setCm(teks);
    const n = Number(teks.replace(',', '.'));
    setM(teks.trim() === '' || !Number.isFinite(n) ? '' : formatQty(n / 100));
  }

  function dariM(teks: string) {
    setM(teks);
    const n = Number(teks.replace(',', '.'));
    setCm(teks.trim() === '' || !Number.isFinite(n) ? '' : formatQty(n * 100));
  }

  return (
    <details className="rounded-lg border border-line bg-background p-3">
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-2 text-sm font-medium text-dark [&::-webkit-details-marker]:hidden">
        <Ruler className="h-4 w-4 text-primary-600" aria-hidden="true" />
        Alat bantu: ubah cm ke m
      </summary>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="konversi-cm" className="block text-xs font-medium text-muted">
            Sentimeter (cm)
          </label>
          <input
            id="konversi-cm"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.1"
            placeholder="Contoh: 300"
            value={cm}
            onChange={(e) => dariCm(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-2 font-mono tabular-nums text-dark"
          />
        </div>
        <div>
          <label htmlFor="konversi-m" className="block text-xs font-medium text-muted">
            Meter (m)
          </label>
          <input
            id="konversi-m"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            placeholder="Contoh: 3"
            value={m}
            onChange={(e) => dariM(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-2 font-mono tabular-nums text-dark"
          />
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">1 m = 100 cm. Salin angka meter ke kolom ukuran.</p>
    </details>
  );
}
