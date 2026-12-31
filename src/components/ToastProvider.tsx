import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';

type ToastFn = (message: string) => void;

const ToastContext = createContext<ToastFn>(() => {});

/** Panggil untuk menampilkan toast di pojok bawah (hilang otomatis setelah 2 detik). */
export function useToast(): ToastFn {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [pesan, setPesan] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  const tampil = useCallback((message: string) => {
    setPesan(message);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPesan(null), 2000);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    []
  );

  const value = useMemo(() => tampil, [tampil]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="no-print pointer-events-none fixed bottom-20 left-4 right-4 z-[60] flex justify-center md:bottom-6 md:left-6 md:right-auto md:justify-start"
      >
        {pesan && (
          <div className="pointer-events-auto flex max-w-sm items-start gap-2 rounded-lg border border-dark bg-dark px-4 py-3 text-sm font-medium text-white shadow-sm">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" aria-hidden="true" />
            <span>{pesan}</span>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
