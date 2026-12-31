import { Check, ListChecks, MessageCircle, Ruler } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { WizardStep } from '@/types';

const steps: { key: WizardStep; no: string; label: string; short: string; Icon: LucideIcon }[] = [
  { key: 'pick', no: '01', label: 'Pilih pekerjaan', short: 'Pekerjaan', Icon: ListChecks },
  { key: 'input', no: '02', label: 'Masukkan ukuran', short: 'Ukuran', Icon: Ruler },
  { key: 'result', no: '03', label: 'Kirim ke toko', short: 'Kirim', Icon: MessageCircle },
];

export default function Progress({ step }: { step: WizardStep }) {
  const idx = steps.findIndex((s) => s.key === step);

  return (
    <ol className="flex flex-wrap items-center gap-2 text-xs sm:text-sm" aria-label="Langkah kalkulator">
      {steps.map((s, i) => {
        const status = i < idx ? 'done' : i === idx ? 'current' : 'todo';
        const badge =
          status === 'current'
            ? 'border-primary bg-primary text-dark'
            : status === 'done'
              ? 'border-dark bg-white text-dark'
              : 'border-line bg-white text-muted';

        return (
          <li
            key={s.key}
            className="flex items-center gap-2"
            aria-current={status === 'current' ? 'step' : undefined}
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border font-mono text-xs ${badge}`}
            >
              {status === 'done' ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <s.Icon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </span>
            <span className={status === 'current' ? 'font-semibold text-dark' : 'text-muted'}>
              <span className="hidden sm:inline">{s.label}</span>
              <span className="sm:hidden">{s.short}</span>
              {status === 'done' && <span className="sr-only"> (selesai)</span>}
            </span>
            {i < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`mx-1 hidden h-px w-6 sm:block md:w-10 ${
                  i < idx ? 'bg-dark' : 'bg-line'
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
