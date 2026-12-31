import { useEffect, useState } from 'react';
import { X, Minus, Plus, Trash2, MessageCircle, Copy } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useCatalogCart } from '@/contexts/CatalogCartContext';
import { useToast } from '@/components/ToastProvider';
import { useStore } from '@/services/store';
import { formatRp } from '@/utils/format';
import { buildCartMessage, copyText, openWhatsApp } from '@/services/cartService';

type Props = { open: boolean; onClose: () => void };

export default function CartDrawer({ open, onClose }: Props) {
  const { cart, updateQty, removeFromCart, clearCart } = useCatalogCart();
  const toast = useToast();
  const store = useStore();
  const [waPreview, setWaPreview] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!open) {
      setWaPreview(false);
      setFallback(false);
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      function onKey(e: KeyboardEvent) {
        if (e.key === 'Escape') onClose();
      }
      document.addEventListener('keydown', onKey);
      return () => {
        document.removeEventListener('keydown', onKey);
        document.body.style.overflow = prev;
      };
    }
  }, [open, onClose]);

  if (!open) return null;

  const items = cart.items;
  const total = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
  const finalMessage = buildCartMessage(items, store);

  function kirim() {
    if (items.length === 0) {
      toast('Daftar belanja kosong.');
      return;
    }
    setWaPreview(true);
    setMessage(finalMessage);
  }

  function bukaWa() {
    const ok = openWhatsApp(store.whatsapp, message || finalMessage);
    if (ok) {
      toast('Membuka WhatsApp…');
      setWaPreview(false);
    } else {
      setFallback(true);
    }
  }

  async function salin() {
    const ok = await copyText(message || finalMessage);
    toast(ok ? 'Daftar tersalin.' : 'Gagal menyalin.');
  }

  function kosongkan() {
    clearCart();
    toast('Daftar dikosongkan.');
  }

  return createPortal(
    <div className="no-print fixed inset-0 z-50">
      <div className="absolute inset-0 bg-dark/60" onClick={onClose} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Daftar Belanja Rencana"
        className="absolute inset-x-0 bottom-0 flex max-h-[85dvh] flex-col overflow-hidden rounded-t-2xl border-t border-line bg-[#F6F4EE] shadow-sm sm:inset-y-0 sm:right-0 sm:left-auto sm:h-full sm:max-h-none sm:w-96 sm:rounded-none sm:rounded-l-lg sm:border-l sm:border-t-0"
      >
        {/* Header tetap di atas */}
        <div className="flex shrink-0 items-center justify-between border-b border-line/70 px-4 py-3">
          <h2 className="text-lg font-bold">Daftar Belanja Rencana</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Area scroll: seluruh isi panel */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-3 pb-8">
          {items.length === 0 ? (
            <div className="mt-2 flex flex-col items-center gap-2 rounded-lg border border-dashed border-line bg-white p-8 text-center">
              <p className="font-medium text-dark">Daftar belanja kosong.</p>
              <p className="text-sm text-muted">
                Tambahkan material dari Referensi Material &amp; Tambahan Rencana.
              </p>
              <a
                href="#katalog"
                onClick={onClose}
                className="mt-2 inline-flex min-h-[44px] items-center rounded-lg bg-primary px-4 py-2 font-semibold text-dark"
              >
                Lihat Katalog
              </a>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {items.map((it) => (
                  <div key={it.productId} className="rounded-lg border border-line bg-white p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">{it.name}</p>
                        <p className="text-xs text-muted">{it.productId}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          removeFromCart(it.productId);
                          toast('Item dihapus.');
                        }}
                        aria-label="Hapus"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-error"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-line bg-white">
                        <button
                          type="button"
                          onClick={() => updateQty(it.productId, it.qty - 1)}
                          disabled={it.qty <= 1}
                          aria-label="Kurangi jumlah"
                          className="inline-flex h-10 w-10 items-center justify-center disabled:opacity-40"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span className="w-8 text-center font-mono tabular-nums">{it.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(it.productId, it.qty + 1)}
                          aria-label="Tambah jumlah"
                          className="inline-flex h-10 w-10 items-center justify-center"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="font-mono text-sm font-semibold tabular-nums">
                        {formatRp(it.qty * it.unitPrice)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-line bg-white p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-body">Subtotal</span>
                  <span className="font-mono font-semibold tabular-nums">{formatRp(total)}</span>
                </div>
                <p className="mt-1 text-xs text-muted">Harga toko, final via WhatsApp.</p>
                <p className="mt-2 text-lg font-bold tabular-nums">{formatRp(total)}</p>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={kirim}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 font-semibold text-dark"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Kirim ke WhatsApp
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={salin}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-dark"
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Salin Daftar
                  </button>
                  <button
                    type="button"
                    onClick={kosongkan}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg px-3 py-2 text-sm font-medium text-error"
                  >
                    Kosongkan
                  </button>
                </div>
              </div>
            </>
          )}

          {/* WA preview */}
          {waPreview && (
            <div className="rounded-lg border border-line bg-white p-3">
              <p className="text-xs font-medium text-muted">Pratinjau pesan WhatsApp</p>
              <div className="mt-2 rounded-lg bg-[#DCF8C6] p-3 text-sm text-dark">
                <pre className="whitespace-pre-wrap font-sans">{message}</pre>
                <div className="mt-1 text-right text-[10px] text-muted">✓✓</div>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={bukaWa}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#25D366] px-3 py-2 font-semibold text-dark"
                >
                  Buka WhatsApp
                </button>
                <button
                  type="button"
                  onClick={salin}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-line bg-white px-3 py-2 text-sm"
                >
                  Salin
                </button>
              </div>
            </div>
          )}

          {/* fallback popup blocked */}
          {fallback && (
            <div className="rounded-lg border border-error/30 bg-red-50 p-3">
              <p className="text-sm text-error">
                Popup diblokir. Salin pesan lalu buka WhatsApp manual.
              </p>
              <textarea
                readOnly
                value={message || finalMessage}
                className="mt-2 h-32 w-full rounded-lg border border-line bg-white p-2 text-xs"
              />
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={salin}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-line bg-white px-3 py-2 text-sm"
                >
                  Salin Pesan
                </button>
                <a
                  href={
                    'https://wa.me/' +
                    (store.whatsapp.startsWith('62')
                      ? store.whatsapp
                      : '62' + store.whatsapp.replace(/^0/, '')) +
                    '?text=' +
                    encodeURIComponent(message || finalMessage)
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#25D366] px-3 py-2 text-sm font-semibold text-dark"
                >
                  Buka Manual
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}