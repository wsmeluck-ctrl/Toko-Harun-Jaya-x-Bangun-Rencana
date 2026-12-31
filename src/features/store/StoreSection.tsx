import { useEffect, useState } from 'react';
import { Clock, ExternalLink, MapPin, MessageCircle, Truck } from 'lucide-react';
import RegMarks from '@/components/RegMarks';
import StoreSketch from '@/components/StoreSketch';
import { useStore } from '@/services/store';
import { buatTautanWA, formatWA } from '@/utils/format';
import type { LucideIcon } from 'lucide-react';

type InfoItem = { Icon: LucideIcon; label: string; value: string };

/** Peta mini sketsa: jalan utama, simpang, dan pin toko (SVG murni). */
function PetaMini() {
  const store = useStore();
  return (
    <svg viewBox="0 0 240 110" className="h-auto w-full" role="img" aria-labelledby="peta-mini-title">
      <title id="peta-mini-title">Sketsa peta lokasi {store.name} di Jl. Jatinom KM 1, Klaten</title>
      <rect width="240" height="110" fill="#F6F4EE" />
      {/* jalan utama */}
      <polygon points="0,62 240,38 240,54 0,78" fill="#E7E3DA" stroke="#9CA3AF" strokeWidth="0.8" />
      <line x1="0" y1="70" x2="240" y2="46" stroke="#6B7280" strokeWidth="0.8" strokeDasharray="6 4" />
      {/* jalan kecil */}
      <rect x="64" y="0" width="8" height="110" fill="#E7E3DA" transform="rotate(8 64 0)" />
      <rect x="168" y="10" width="6" height="100" fill="#E7E3DA" transform="rotate(8 168 10)" />
      {/* blok bangunan */}
      <rect x="24" y="18" width="26" height="18" fill="#fff" stroke="#9CA3AF" strokeWidth="0.8" />
      <rect x="88" y="14" width="34" height="20" fill="#fff" stroke="#9CA3AF" strokeWidth="0.8" />
      <rect x="92" y="76" width="28" height="18" fill="#fff" stroke="#9CA3AF" strokeWidth="0.8" />
      <rect x="186" y="62" width="30" height="20" fill="#fff" stroke="#9CA3AF" strokeWidth="0.8" />
      {/* pin toko */}
      <circle cx="120" cy="52" r="9" fill="#F97316" fillOpacity="0.25" />
      <path d="M120 34 c-5 0 -9 4 -9 9 c0 7 9 15 9 15 s9 -8 9 -15 c0 -5 -4 -9 -9 -9 z" fill="#F97316" stroke="#1F2937" strokeWidth="1.2" />
      <circle cx="120" cy="43" r="3" fill="#fff" />
      <text x="132" y="44" fontFamily="ui-monospace, Menlo, monospace" fontSize="8" fill="#1F2937">
        {store.name}
      </text>
      <text x="8" y="102" fontFamily="ui-monospace, Menlo, monospace" fontSize="8" fill="#6B7280">
        Jl. Jatinom KM 1 → arah Klaten
      </text>
    </svg>
  );
}

export default function StoreSection() {
  const store = useStore();
  const [coverFailed, setCoverFailed] = useState(false);
  useEffect(() => {
    setCoverFailed(false);
  }, [store.cover_url]);
  const info: InfoItem[] = [
    { Icon: MapPin, label: 'Alamat', value: store.address },
    { Icon: Clock, label: 'Jam buka', value: store.hours },
    { Icon: Truck, label: 'Area kirim', value: store.area },
  ];
  const wa = buatTautanWA(
    `Halo ${store.name}, saya mau tanya stok dan harga material untuk renovasi.`
  );
  const qrWa = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(wa)}`;

  return (
    <section id="toko" className="no-print scroll-mt-24 border-t border-line py-16 md:py-24">
      <div className="relative mx-auto max-w-6xl px-4 md:px-6">
        <RegMarks />
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-muted">
              SECTION 04 — TOKO
            </p>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">
              Ambil di toko atau tanya dulu lewat WhatsApp
            </h2>
            <p className="mt-3 max-w-lg text-muted">
              BangunRencana dibuat untuk pelanggan {store.name}. Kirim daftar belanja dari
              kalkulator, lalu konfirmasi stok dan harga lewat WhatsApp.
            </p>
            <p className="mt-2 max-w-lg text-sm text-body">
              Melayani renovasi rumah warga Jatinom & sekitar Klaten. Bingung butuh berapa sak?
              Tulis ukuran ruangan, kami bantu hitung daftar belanjanya.
            </p>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {[
                'Ambil di toko (Jl. Jatinom KM 1)',
                'Bisa diantar area Jatinom & sekitar Klaten (ongkir konfirmasi WA)',
                'Cek stok cepat via WhatsApp',
                'Bayar di tempat / transfer (konfirmasi toko)',
              ].map((t) => (
                <div key={t} className="rounded-lg border border-line bg-white p-2 text-xs text-body">{t}</div>
              ))}
            </div>

            {store.cover_url && !coverFailed ? (
              <div className="relative mt-6 overflow-hidden rounded-lg border border-line bg-white">
                <img
                  src={store.cover_url}
                  alt={`Foto sampul ${store.name}`}
                  loading="lazy"
                  decoding="async"
                  onError={() => setCoverFailed(true)}
                  className="h-40 w-full object-cover"
                />
                {store.cover_url.startsWith('data:') && (
                  <span className="absolute left-2 top-2 rounded-md border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[9px] font-medium text-amber-700">
                    FOTO LOKAL (DEMO)
                  </span>
                )}
              </div>
            ) : (
              <div className="mt-6 rounded-lg border border-line bg-white p-3">
                <p className="mb-2 font-mono text-[11px] uppercase tracking-wide text-muted">
                  Sketsa toko
                </p>
                <StoreSketch />
              </div>
            )}
            {store.gallery_urls && store.gallery_urls.length > 0 ? (
              <div className="mt-4 grid grid-cols-3 gap-2">
                {store.gallery_urls.map((u, i) => (
                  <img
                    key={i}
                    src={u}
                    alt={`Galeri ${store.name} ${i + 1}`}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="h-20 w-full rounded-lg border border-line object-cover"
                  />
                ))}
              </div>
            ) : null}
            <div className="mt-6 rounded-lg border border-line bg-white p-3">
              <p className="mb-2 font-mono text-[11px] uppercase tracking-wide text-muted">
                Peta mini — sketsa lokasi
              </p>
              <PetaMini />
            </div>
          </div>

          {/* Kartu nama toko bergaya blueprint */}
          <div className="relative rounded-lg border border-line bg-white p-6 shadow-[0_2px_0_#E7E3DA]">
            <span
              aria-hidden="true"
              className="absolute left-0 right-0 top-0 h-1.5 rounded-t-lg bg-dark"
            />
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-muted">
                  Info toko · Toko Harun Jaya
                </p>
                <p className="mt-1 font-heading text-xl font-bold text-dark">{store.name}</p>
                <p className="text-xs text-muted">Toko bangunan · {store.area}</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary font-mono text-sm font-bold text-dark">
                HJ
              </span>
            </div>

            <dl className="mt-4 space-y-4 text-sm">
              {info.map(({ Icon, label, value }) => (
                <div key={label} className="flex gap-3">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
                  <div>
                    <dt className="font-medium text-dark">{label}</dt>
                    <dd className="text-muted">{value}</dd>
                  </div>
                </div>
              ))}
              <div className="flex gap-3">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
                <div>
                  <dt className="font-medium text-dark">WhatsApp</dt>
                  <dd className="font-mono text-muted">{formatWA(store.whatsapp)}</dd>
                </div>
              </div>
            </dl>

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <img
                src={qrWa}
                width={96}
                height={96}
                alt={`Kode QR WhatsApp ${store.name}`}
                className="rounded-lg border border-line bg-white p-1"
                loading="lazy"
              />
              <div className="min-w-[140px] flex-1">
                <p className="text-xs text-muted">Scan QR untuk chat WhatsApp toko.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-press
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1da851] bg-wa px-4 py-2.5 text-sm font-semibold text-dark hover:brightness-95 active:border-b-2 active:border-[#1da851]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Chat {store.name}
                  </a>
                  <a
                    href={store.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-press
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold text-dark hover:border-dark active:border-b-2 active:border-dark"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    Buka Google Maps
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
