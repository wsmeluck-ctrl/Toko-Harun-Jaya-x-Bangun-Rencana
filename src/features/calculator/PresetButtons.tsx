import { Calculator } from 'lucide-react';
import { presets } from '@/data/presets';
import type { JobType, Preset } from '@/types';

type Props = {
  aktif: JobType | null;
  onPick: (preset: Preset) => void;
};

export default function PresetButtons({ aktif, onPick }: Props) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {presets.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onPick(p)}
          aria-label={`Hitung cepat: ${p.label}`}
          className={`inline-flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm font-medium text-dark hover:border-primary ${
            aktif === p.job ? 'border-primary' : 'border-line'
          }`}
        >
          <Calculator className="h-3.5 w-3.5 text-primary-600" aria-hidden="true" />
          {p.label}
        </button>
      ))}
    </div>
  );
}
