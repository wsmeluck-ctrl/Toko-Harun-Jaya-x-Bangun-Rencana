import { X } from 'lucide-react';
import Modal from '@/components/Modal';

type Props = {
  open: boolean;
  url: string;
  onClose: () => void;
};

const TITLE_ID = 'qr-modal-title';

/** Modal QR: gambar dari api.qrserver.com, Esc menutup, fokus terkunci. */
export default function QrModal({ open, url, onClose }: Props) {
  const src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`;

  return (
    <Modal open={open} onClose={onClose} titleId={TITLE_ID}>
      <div className="flex items-start justify-between gap-3">
        <h3 id={TITLE_ID} className="text-lg font-semibold">
          QR hasil hitungan
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line text-body hover:border-dark hover:text-dark"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 flex flex-col items-center gap-3">
        <img
          src={src}
          width={200}
          height={200}
          alt={`Kode QR untuk membuka hasil hitungan di ${url}`}
          className="rounded-lg border border-line bg-white p-2"
        />
        <p className="text-sm text-body">Scan untuk buka hasil di HP</p>
        <p className="w-full break-all rounded-lg border border-line bg-background px-3 py-2 font-mono text-xs text-muted">
          {url}
        </p>
      </div>
    </Modal>
  );
}
