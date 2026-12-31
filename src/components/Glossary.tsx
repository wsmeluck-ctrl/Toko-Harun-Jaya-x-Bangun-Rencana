import { useEffect, useId, useRef, useState } from 'react';

export type Istilah = 'waste' | 'campuran' | 'k225' | 'kubik' | 'sak';

const kamus: Record<Istilah, { label: string; arti: string }> = {
  waste: {
    label: 'waste',
    arti: 'Sisa bahan yang terbuang karena pecah, retak, atau terpotong saat pasang. Kalkulator memakai 5% (bisa diubah 0–10%).',
  },
  campuran: {
    label: '1:4',
    arti: 'Perbandingan adukan 1 bagian semen : 4 bagian pasir pasang. Dipakai untuk pasangan bata.',
  },
  k225: {
    label: 'K-225',
    arti: 'Kelas mutu beton (tekan ± 22,5 MPa / 225 kg/cm²). Dipakai untuk dak atau cor struktur.',
  },
  kubik: {
    label: 'kubik',
    arti: 'Satuan volume (m³). 1 kubik = 1 meter × 1 meter × 1 meter. Pasir dan split dijual per kubik.',
  },
  sak: {
    label: 'sak',
    arti: 'Kemasan semen 40 kg atau 50 kg. 1 sak semen tidak selalu sama beratnya antar merek; di sini dihitung 40 kg.',
  },
};

type Props = {
  istilah: Istilah;
  /** Teks tampilan bila ingin berbeda dari label kamus. */
  children?: React.ReactNode;
};

/** Istilah teknis dengan penjelasan singkat saat diklik. */
export default function Glossary({ istilah, children }: Props) {
  const [buka, setBuka] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const data = kamus[istilah];

  useEffect(() => {
    if (!buka) return;
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setBuka(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setBuka(false);
    }
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [buka]);

  return (
    <span ref={ref} className="relative inline-block">
      <button
        type="button"
        aria-expanded={buka}
        aria-controls={`${id}-panel`}
        onClick={() => setBuka((b) => !b)}
        className="inline rounded-sm border-b border-dotted border-current font-mono underline-offset-2 hover:text-dark"
      >
        {children ?? data.label}
      </button>
      {buka && (
        <span
          id={`${id}-panel`}
          role="tooltip"
          className="absolute bottom-full left-1/2 z-30 mb-2 block w-60 -translate-x-1/2 rounded-lg border border-dark bg-white p-2.5 text-left font-sans text-xs normal-case leading-relaxed tracking-normal text-body shadow-sm"
        >
          <strong className="block font-semibold text-dark">{data.label}</strong>
          {data.arti}
        </span>
      )}
    </span>
  );
}
