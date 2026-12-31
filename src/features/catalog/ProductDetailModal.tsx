import { useEffect, useState } from 'react';
import { X, Minus, Plus, MessageCircle, ShoppingCart } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useCatalogCart } from '@/contexts/CatalogCartContext';
import { useToast } from '@/components/ToastProvider';
import ProductWireframe from '@/components/ProductWireframe';
import { formatRp } from '@/utils/format';
import { getDemoImage } from '@/utils/demoImages';
import { buildProductInquiryMessage, openWhatsApp } from '@/services/cartService';
import { useStore } from '@/services/store';
import type { Product } from '@/types';

type Props = { product: Product | null; onClose: () => void; onSelectDetail?: (id: string) => void };

export default function ProductDetailModal({ product, onClose, onSelectDetail }: Props) {
  const { addToCart, catalog } = useCatalogCart();
  const products = catalog.products;
  const toast = useToast();
  const store = useStore();
  const [qty, setQty] = useState(1);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [product?.id]);

  useEffect(() => {
    if (product) setQty(1);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [product, onClose]);

  if (!product) return null;
  const demoImg = !product.image_url ? getDemoImage(product.id) : null;
  const imgSrc = product.image_url || demoImg;

  const related = (product.related_ids ?? [])
    .map((id: string) => products.find((p: Product) => p.id === id))
    .filter(Boolean) as Product[];

  function tambah() {
    if (product!.price_status === 'unavailable') return;
    addToCart(product!.id, qty);
    toast('Ditambahkan ke daftar belanja.');
  }

  function tanya() {
    const msg = buildProductInquiryMessage(product!, qty);
    const ok = openWhatsApp(store.whatsapp, msg);
    if (!ok) toast('Popup diblokir. Salin pesan manual.');
    else toast('Membuka WhatsApp…');
  }

  return createPortal(
    <div className="no-print fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-dark/60" aria-hidden="true" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-line bg-[#F6F4EE] p-5 shadow-sm sm:rounded-lg sm:p-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-white text-dark hover:border-dark"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="flex h-40 items-center justify-center rounded-lg border border-line bg-white sm:h-[40vh]">
            {imgSrc && !imgError ? (
              <img src={imgSrc as string} alt={`Foto ${product.name}`} loading="lazy" decoding="async" onError={() => setImgError(true)} className="h-full w-full object-contain" />
            ) : (
              <ProductWireframe kind={product.wireframe_kind ?? 'semen'} className="h-28 w-auto" />
            )}
          </div>
          <div className="flex-1">
            <p className="font-mono text-xs uppercase tracking-widest text-muted">
              {product.category} · {product.id}
            </p>
            <span className="mt-1 inline-block rounded-lg border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-dark">
              {product.price_status === 'confirmed' ? 'Harga Toko' : product.price_status === 'unavailable' ? 'Belum Tersedia' : 'Simulasi'}
            </span>
            <h2 id="detail-title" className="mt-2 text-xl font-bold">
              {product.name}
            </h2>
            <p className="mt-1 text-sm text-muted">{product.description}</p>
          </div>
        </div>

        {product.specs && product.specs.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-semibold">Spesifikasi</p>
            <ul className="mt-1 list-disc pl-5 text-sm text-body">
              {product.specs.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        )}

        {product.fungsi && (
          <p className="mt-3 text-sm text-body">
            <span className="font-semibold">Fungsi:</span> {product.fungsi}
          </p>
        )}

        <div className="mt-3 text-sm text-body">
          <span className="font-semibold">Sering dipakai untuk:</span>{' '}
          {product.category === 'Keramik'
            ? 'Keramik Lantai'
            : product.category === 'Cat'
              ? 'Pengecatan'
              : 'Dinding'}
          {' · '}
          <a href="#kalkulator" className="text-primary underline" onClick={onClose}>
            Hitung kebutuhan terkait
          </a>
        </div>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="font-mono text-2xl font-semibold tabular-nums text-dark">
            {product.price_status === 'unavailable' ? 'Harga belum tersedia' : formatRp(product.price)}
          </span>
          {product.price_status !== 'unavailable' && (
            <span className="text-sm text-muted">/ {product.unit}</span>
          )}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <span className="text-sm font-medium">Jumlah</span>
          <div className="inline-flex items-center rounded-lg border border-line bg-white">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
              className="inline-flex h-9 w-9 items-center justify-center text-dark disabled:opacity-40"
              aria-label="Kurangi"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="w-10 text-center font-mono tabular-nums">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              className="inline-flex h-9 w-9 items-center justify-center text-dark"
              aria-label="Tambah"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={product.price_status === 'unavailable'}
            onClick={tambah}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-dark hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            Tambah ke Daftar Belanja
          </button>
          <button
            type="button"
            onClick={tanya}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 font-semibold text-dark hover:border-dark"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Tanya via WhatsApp
          </button>
        </div>

        {related.length > 0 && (
          <div className="mt-6">
            <p className="text-sm font-semibold">Sering dibeli bersama</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {related.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    /* ganti detailId melalui context tidak tersedia di sini; pakai window event */
                    onSelectDetail?.(r.id);
                  }}
                  className="flex items-center gap-2 rounded-lg border border-line bg-white p-2 text-left hover:border-dark"
                >
                  <ProductWireframe kind={r.wireframe_kind ?? 'semen'} className="h-10 w-auto" />
                  <span className="text-xs font-medium">{r.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
