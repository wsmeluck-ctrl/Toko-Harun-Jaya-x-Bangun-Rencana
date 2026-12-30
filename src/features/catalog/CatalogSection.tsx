import { useMemo, useState } from 'react';
import { PackageOpen } from 'lucide-react';
import { produk } from '@/data/produk';
import { SEMUA_KATEGORI, daftarKategori, filterProduk } from '@/utils/catalog';
import { formatRp } from '@/utils/format';
import type { Product } from '@/types';

function ProdukCard({ p }: { p: Product }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-line bg-white">
      {/* Tidak ada foto. Placeholder jujur berisi kategori dan kode produk. */}
      <div className="relative flex h-24 items-center justify-center border-b border-line bg-gray-100 px-3">
        <span className="text-center font-mono text-xs uppercase tracking-widest text-muted">
          {p.category} · {p.id}
        </span>
        <span className="absolute right-2 top-2 rounded-lg border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-dark">
          Simulasi
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-base font-semibold">{p.name}</h3>
        {p.description && <p className="mt-1 text-sm text-muted">{p.description}</p>}
        <div className="mt-4 flex flex-wrap items-baseline gap-x-1.5">
          <span className="font-mono text-lg font-semibold tabular-nums text-dark">
            {formatRp(p.price)}
          </span>
          <span className="text-sm text-muted">/ {p.unit}</span>
        </div>
      </div>
    </article>
  );
}

export default function CatalogSection() {
  const [kategori, setKategori] = useState<string>(SEMUA_KATEGORI);
  const kategoriList = useMemo(() => daftarKategori(produk), []);
  const hasil = useMemo(() => filterProduk(produk, kategori), [kategori]);

  return (
    <section id="katalog" className="no-print scroll-mt-24 py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-muted">Katalog</p>
          <h2 className="mt-2 text-2xl font-bold md:text-3xl">Material yang ada di toko</h2>
          <p className="mt-3 text-muted">
            {produk.length} produk contoh. Harga masih simulasi dan dikonfirmasi lewat WhatsApp.
          </p>
        </div>

        <div
          className="mt-6 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter kategori produk"
        >
          {[SEMUA_KATEGORI, ...kategoriList].map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kategori === k}
              onClick={() => setKategori(k)}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                kategori === k
                  ? 'border-dark bg-dark text-white'
                  : 'border-line bg-white text-body hover:border-dark'
              }`}
            >
              {k}
            </button>
          ))}
        </div>

        <p className="mt-4 text-xs text-muted" role="status" aria-live="polite">
          Menampilkan {hasil.length} produk
          {kategori === SEMUA_KATEGORI ? '' : ` di kategori ${kategori}`}.
        </p>

        {hasil.length === 0 ? (
          <div className="mt-6 flex flex-col items-center gap-2 rounded-lg border border-dashed border-line bg-white p-10 text-center">
            <PackageOpen className="h-8 w-8 text-muted" aria-hidden="true" />
            <p className="font-medium text-dark">Belum ada produk di kategori ini.</p>
            <p className="text-sm text-muted">
              Pilih kategori lain atau tanyakan langsung ke toko.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hasil.map((p) => (
              <ProdukCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
