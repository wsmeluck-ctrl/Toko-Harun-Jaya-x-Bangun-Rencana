import { Bath, BrickWall, Calculator, Paintbrush } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { presets } from '@/data/presets';
import type { JobType, Preset } from '@/types';

type Props = {
  aktif: JobType | null;
  onPick: (preset: Preset) => void;
};

const presetIcons: Record<string, LucideIcon> = {
  'kamar-mandi': Bath,
  'cat-kamar': Paintbrush,
  dinding: BrickWall,
};

export default function PresetButtons({ aktif, onPick }: Props) {
  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-3">
      {presets.map((p) => {
        const Icon = presetIcons[p.id] ?? Calculator;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onPick(p)}
            aria-label={`Hitung cepat: ${p.label}`}
            className={`inline-flex min-h-[56px] w-full items-center justify-center gap-3 rounded-lg border bg-white px-4 py-3 text-base font-semibold text-dark hover:border-primary active:border-b-2 active:border-primary ${
              aktif === p.job ? 'border-primary' : 'border-line'
            }`}
          >
            <Icon className="h-5 w-5 text-primary-600" aria-hidden="true" />
            {p.label}
          </button>
        );
      })}
    </div>
  );
}
