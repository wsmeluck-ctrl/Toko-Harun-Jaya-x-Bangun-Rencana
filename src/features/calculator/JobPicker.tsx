import { BrickWall, ChevronRight, Grid2x2, Paintbrush } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { JobType } from '@/types';

const jobs: { type: JobType; title: string; desc: string; Icon: LucideIcon }[] = [
  {
    type: 'keramik_lantai',
    title: 'Keramik Lantai',
    desc: 'Hitung dus keramik, perekat, dan nat untuk lantai ruangan.',
    Icon: Grid2x2,
  },
  {
    type: 'pengecatan',
    title: 'Pengecatan Dinding',
    desc: 'Hitung kaleng cat untuk dinding interior, dua lapis.',
    Icon: Paintbrush,
  },
  {
    type: 'pasangan_bata',
    title: 'Pasangan Bata',
    desc: 'Hitung bata merah, semen, dan pasir untuk dinding baru.',
    Icon: BrickWall,
  },
];

export default function JobPicker({ onPick }: { onPick: (job: JobType) => void }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {jobs.map((j) => (
        <button
          key={j.type}
          type="button"
          onClick={() => onPick(j.type)}
          className="group flex flex-col rounded-lg border border-line bg-white p-6 text-left hover:border-primary focus-visible:border-primary"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-background">
            <j.Icon className="h-5 w-5 text-primary-600" aria-hidden="true" />
          </span>
          <span className="mt-4 font-heading text-lg font-semibold text-dark">{j.title}</span>
          <span className="mt-1 flex-1 text-sm text-muted">{j.desc}</span>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-dark">
            Pilih
            <ChevronRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </button>
      ))}
    </div>
  );
}
