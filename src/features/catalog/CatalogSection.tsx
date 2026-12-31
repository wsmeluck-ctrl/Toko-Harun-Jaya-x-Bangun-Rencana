import { useEffect, useMemo, useState } from 'react';
import { Search, PackageOpen } from 'lucide-react';
import { useCatalogCart } from '@/contexts/CatalogCartContext';
import { useToast } from '@/components/ToastProvider';
import RegMarks from '@/components/RegMarks';
import ProductWireframe from '@/components/ProductWireframe';
import ProductDetailModal from './ProductDetailModal';
import { formatRp } from '@/utils/format';
import { getDemoImage } from '@/utils/demoImages';
import { buildProductInquiryMessage, openWhatsApp } from '@/services/cartService';
import { bundles } from '@/data/bundles';
import { Truck, MapPin, MessageCircle, Wallet } from 'lucide-react';
import { useStore } from '@/services/store';
import { SEMUA_KATEGORI, daftarKategori, filterProduk } from '@/utils/catalog';
import type { Product, CatalogSort } from '@/types';

const PAGE_SIZE = 6;

function useDebounce(value: string, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function ProdukCard({ p, onDetail }: { p: Product; onDetail: (id: string) => void }) {
  const { addToCart } = useCatalogCart();
  const toast = useToast();
  const store = useStore();
  const [busy, setBusy] = useState(false);
  const [imgError, setImgError] = useState(false);
  const demoImg = !p.image_url ? getDemoImage(p.id) : null;
  const imgSrc = p.image_url || demoImg;

  function tambah(e: React.MouseEvent) {
    e.stopPropagation();
    if (p.price_status === 'unavailable' || busy) return;
    setBusy(true);
    addToCart(p.id, 1);
    toast('Ditambahkan ke daftar belanja.');
    setTimeout(() => setBusy(false), 300);
  }

  function tanya(e: React.MouseEvent) {
    e.stopPropagation();
    const msg = buildProductInquiryMessage(p, 1);
    const ok = openWhatsApp(store.whatsapp, msg);
    toast(ok ? 'Membuka WhatsApp…' : 'Popup diblokir. Salin pesan manual.');
  }

  const tag = [p.id, p.category, p.spec].filter(Boolean).join(' / ');

  return (
    <article
      onClick={() => onDetail(p.id)}
      className="flex cursor-pointer flex-col overflow-hidden rounded-lg border border-line bg-white active:translate-y-[1px]"
    >
      <div className="relative flex h-20 items-center justify-center border-b border-line bg-background bg-blueprint-grid sm:h-32">
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-0 top-0 w-1.5"
          style={{ backgroundImage: 'repeating-linear-gradient(135deg, #F97316 0 5px, #1F2937 5px 7px)' }}
        />
        <span aria-hidden="true" className="absolute left-1/2 top-2 h-2 w-2 -translate-x-1/2 rounded-full border border-dark/40 bg-background" />
        <span className="absolute right-1.5 top-1.5 rounded-md border border-orange-200 bg-orange-50 px-1.5 py-0.5 text-[10px] font-medium text-dark">
          {p.price_status === 'confirmed' ? 'Harga Toko' : p.price_status === 'unavailable' ? 'Belum Tersedia' : 'Simulasi'}
        </span>
        {imgSrc && !imgError ? (
          <>
            <img
              src={imgSrc as string}
              alt={`Foto ${p.name}`}
              loading="lazy"
              decoding="async"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
            {String(imgSrc).startsWith('data:') && (
              <span className="absolute left-1.5 top-1.5 rounded-md border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[9px] font-medium text-amber-700">
                DEMO
              </span>
            )}
          </>
        ) : (
          <ProductWireframe kind={p.wireframe_kind ?? 'semen'} className="h-14 w-auto sm:h-16" />
        )}
        <span className="absolute bottom-1.5 left-2.5 font-mono text-[10px] uppercase tracking-widest text-dark/70 truncate max-w-[calc(100%-1rem)]">
          {tag}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-2 sm:p-3">
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted truncate">{p.id} · {p.category}</p>
        <h3 className="mt-0.5 text-[13px] font-semibold leading-snug line-clamp-2">{p.name}</h3>
        {p.description && <p className="mt-1 line-clamp-1 text-[11px] text-muted">{p.description}</p>}
        <div className="mt-2 flex flex-wrap items-baseline gap-x-1">
          <span className="font-mono text-sm font-semibold tabular-nums text-dark">
            {p.price_status === 'unavailable' ? 'Harga belum tersedia' : formatRp(p.price)}
          </span>
          {p.price_status !== 'unavailable' && <span className="text-[11px] text-muted">/ {p.unit}</span>}
        </div>
        <div className="mt-2 flex gap-1.5">
          <button
            type="button"
            disabled={p.price_status === 'unavailable' || busy}
            onClick={tambah}
            className="relative inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-lg bg-primary px-2 text-xs font-semibold text-dark hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50 after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-['']"
          >
            + Tambah
          </button>
          <button
            type="button"
            onClick={tanya}
            className="relative inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-line bg-white px-2 text-xs font-medium text-dark hover:border-dark after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-['']"
          >
            Tanya
          </button>
        </div>
      </div>
    </article>
  );
}

export default function CatalogSection() {
  const { catalog, setQuery, setCategory, setSort, setDetailId, addToCart } = useCatalogCart();
  const { products, loading, query, category, sort, detailId } = catalog;
  const [input, setInput] = useState(query);
  const debounced = useDebounce(input, 200);
  const [halaman, setHalaman] = useState(1);
  const store = useStore();
  const toast = useToast();

  useEffect(() => {
    setQuery(debounced);
  }, [debounced, setQuery]);

  useEffect(() => {
    setHalaman(1);
  }, [query, category, sort]);

  const kategoriList = useMemo(() => daftarKategori(products), [products]);

  const hasil = useMemo(() => {
    let list = filterProduk(products, category);
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    if (sort === 'harga-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === 'harga-desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === 'nama-asc') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, category, query, sort]);

  const totalHalaman = Math.max(1, Math.ceil(hasil.length / PAGE_SIZE));
  const halamanAman = Math.min(halaman, totalHalaman);
  const mulai = (halamanAman - 1) * PAGE_SIZE;
  const halamanIni = hasil.slice(mulai, mulai + PAGE_SIZE);

  const detailProduct = detailId ? products.find((p) => p.id === detailId) ?? null : null;

  function resetFilter() {
    setInput('');
    setQuery('');
    setCategory('Semua');
    setSort('default');
  }

  return (
    <section id="katalog" className="no-print scroll-mt-24 py-12 pb-24 md:py-24 md:pb-24">
      <div className="relative mx-auto max-w-6xl px-3 md:px-6">
        <RegMarks />
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted">SECTION 03 — KATALOG</p>
          <h2 className="mt-2 text-2xl font-bold md:text-3xl">Referensi Material & Tambahan Rencana</h2>
          <p className="mt-3 text-muted">
            {products.length} produk dari toko sebagai referensi material dan tambahan rencana. Harga terkonfirmasi, final lewat WhatsApp.
          </p>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { Icon: MapPin, text: 'Ambil di toko (Jl. Jatinom KM 1)' },
            { Icon: Truck, text: 'Bisa diantar area Jatinom & sekitar Klaten (ongkir konfirmasi WA)' },
            { Icon: MessageCircle, text: 'Cek stok cepat via WhatsApp' },
            { Icon: Wallet, text: 'Bayar di tempat / transfer (konfirmasi toko)' },
          ].map(({ Icon, text }) => (
            <div key={text} className="flex items-center gap-2 rounded-lg border border-line bg-white p-3 text-xs text-body">
              <Icon className="h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
              <span>{text}</span>
            </div>
          ))}
        </div>

        {!catalog.loading && (
          <div className="mt-6">
            <p className="font-mono text-xs uppercase tracking-wide text-muted">Paket siap kerja</p>
            <h3 className="mt-1 text-lg font-semibold text-dark">Paket material siap kerja</h3>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {bundles.map((b) => {
                const items = b.items
                  .map((it) => ({ ...it, product: catalog.products.find((p) => p.id === it.productId) }))
                  .filter((it) => it.product);
                const total = items.reduce((s, it) => s + (it.product!.price * it.qty), 0);
                return (
                  <article key={b.id} className="rounded-lg border border-line bg-white p-4">
                    {b.image_url ? (
                      <img src={b.image_url} alt={`Foto ${b.title}`} loading="lazy" decoding="async" className="mb-3 h-24 w-full rounded-lg object-cover" />
                    ) : null}
                    <h4 className="text-sm font-semibold text-dark">{b.title}</h4>
                    <p className="mt-1 text-xs text-muted">{b.description}</p>
                    <ul className="mt-3 space-y-1 text-xs text-body">
                      {items.map((it) => (
                        <li key={it.productId} className="flex justify-between gap-2">
                          <span>{it.product!.name} × {it.qty}</span>
                          <span className="font-mono tabular-nums">{formatRp(it.product!.price * it.qty)}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 flex items-center justify-between text-sm font-semibold text-dark">
                      <span>Total estimasi</span>
                      <span className="font-mono tabular-nums">{formatRp(total)}</span>
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          items.forEach((it) => addToCart(it.productId, it.qty));
                          toast('Paket ditambahkan ke daftar belanja.');
                        }}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-dark hover:bg-orange-400"
                      >
                        Tambah ke Daftar Belanja
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const msg = [
                            `Halo ${store.name}, saya mau tanya paket: ${b.title}`,
                            ...items.map((it) => `- ${it.product!.name} (${it.productId}) × ${it.qty}`),
                            `Total estimasi: ${formatRp(total)}`,
                            'Catatan: harga final & ongkir dikonfirmasi toko via WhatsApp.',
                          ].join('\n');
                          const ok = openWhatsApp(store.whatsapp, msg);
                          toast(ok ? 'Membuka WhatsApp…' : 'Popup diblokir. Salin pesan manual.');
                        }}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-dark hover:border-dark"
                      >
                        Tanya via WhatsApp
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              type="search"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Cari nama atau kategori..."
              className="h-9 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm text-dark"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as CatalogSort)}
            className="h-9 rounded-lg border border-line bg-white px-3 text-xs text-dark"
          >
            <option value="default">Default</option>
            <option value="harga-asc">Harga Termurah</option>
            <option value="harga-desc">Harga Termahal</option>
            <option value="nama-asc">Nama A–Z</option>
          </select>
        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-2 no-scrollbar" role="group" aria-label="Filter kategori produk">
          {[SEMUA_KATEGORI, ...kategoriList].map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={category === k}
              onClick={() => setCategory(k)}
              className={`inline-flex min-h-[36px] shrink-0 items-center rounded-lg border px-3 py-1.5 text-xs font-medium ${category === k ? 'border-dark bg-dark text-white' : 'border-line bg-white text-body hover:border-dark'}`}
            >
              {k}
            </button>
          ))}
        </div>

        <p className="mt-4 text-xs text-muted" role="status" aria-live="polite">
          Menampilkan {halamanIni.length} dari {hasil.length} produk
          {category === SEMUA_KATEGORI ? '' : ` di kategori ${category}`} · halaman {halamanAman} dari {totalHalaman}.
        </p>

        {loading && (
          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-40 animate-pulse rounded-lg border border-line bg-white" />
            ))}
          </div>
        )}

        {!loading && hasil.length === 0 && (
          <div className="mt-6 flex flex-col items-center gap-2 rounded-lg border border-dashed border-line bg-white p-10 text-center">
            <PackageOpen className="h-8 w-8 text-muted" aria-hidden="true" />
            <p className="font-medium text-dark">
              Belum ada produk untuk &ldquo;{query}&rdquo; di kategori {category}.
            </p>
            <button type="button" onClick={resetFilter} className="mt-2 inline-flex min-h-[44px] items-center rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-dark">
              Reset filter
            </button>
          </div>
        )}

        {!loading && hasil.length > 0 && (
          <>
            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
              {halamanIni.map((p) => (
                <ProdukCard key={p.id} p={p} onDetail={(id) => setDetailId(id)} />
              ))}
            </div>
            {totalHalaman > 1 && (
              <div className="mt-6 flex items-center justify-center gap-3">
                <button type="button" disabled={halamanAman <= 1} onClick={() => setHalaman((h) => Math.max(1, h - 1))} className="inline-flex min-h-[44px] items-center rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-dark hover:border-dark disabled:opacity-40">
                  Sebelumnya
                </button>
                <span className="text-sm text-muted">{halamanAman} / {totalHalaman}</span>
                <button type="button" disabled={halamanAman >= totalHalaman} onClick={() => setHalaman((h) => Math.min(totalHalaman, h + 1))} className="inline-flex min-h-[44px] items-center rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-dark hover:border-dark disabled:opacity-40">
                  Berikutnya
                </button>
              </div>
            )}
          </>
        )}

        <ProductDetailModal
          product={detailProduct}
          onClose={() => setDetailId(null)}
          onSelectDetail={(id) => setDetailId(id)}
        />
      </div>
    </section>
  );
}
