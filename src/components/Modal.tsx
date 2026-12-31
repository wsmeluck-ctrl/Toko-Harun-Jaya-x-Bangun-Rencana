import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

type Props = {
  open: boolean;
  onClose: () => void;
  titleId: string;
  children: ReactNode;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Modal dasar: Esc menutup, fokus terkunci di dalam dialog, fokus kembali ke
 * elemen sebelumnya saat ditutup. Konten dirender lewat portal ke body.
 */
export default function Modal({ open, onClose, titleId, children }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const sebelumnya = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;

    const focusables = () =>
      Array.from(dialog?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );

    const pertama = focusables()[0];
    (pertama ?? dialog)?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeRef.current();
        return;
      }
      if (e.key === 'Tab') {
        const el = focusables();
        if (el.length === 0) {
          e.preventDefault();
          return;
        }
        const first = el[0];
        const last = el[el.length - 1];
        const aktif = document.activeElement;
        if (e.shiftKey && (aktif === first || aktif === dialog)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && aktif === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      sebelumnya?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark/60" aria-hidden="true" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative z-10 max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-lg border border-line bg-white p-5 shadow-sm focus:outline-none sm:p-6"
      >
        {children}
      </div>
    </div>,
    document.body
  );
}
