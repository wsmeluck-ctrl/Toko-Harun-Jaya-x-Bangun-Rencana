import { Clock, ExternalLink, MapPin, MessageCircle, Truck } from 'lucide-react';
import { store } from '@/data/store';
import { buatTautanWA } from '@/utils/format';
import type { LucideIcon } from 'lucide-react';

const info: { Icon: LucideIcon; label: string; value: string }[] = [
  { Icon: MapPin, label: 'Alamat', value: store.address },
  { Icon: Clock, label: 'Jam buka', value: store.hours },
  { Icon: Truck, label: 'Area kirim', value: store.area },
];

export default function StoreSection() {
  const wa = buatTautanWA(
    `Halo ${store.name}, saya mau tanya stok dan harga material untuk renovasi.`
  );

  return (
    <section id="toko" className="no-print scroll-mt-24 border-t border-line py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-muted">Toko</p>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">
              Ambil di toko atau tanya dulu lewat WhatsApp
            </h2>
            <p className="mt-3 max-w-lg text-muted">
              BangunRencana dibuat untuk pelanggan {store.name}. Kirim daftar belanja dari
              kalkulator, lalu konfirmasi stok dan harga lewat WhatsApp.
            </p>
          </div>

          <div className="rounded-lg border border-line bg-white p-6">
            <p className="font-heading text-lg font-semibold text-dark">{store.name}</p>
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
            </dl>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#1da851] bg-wa px-4 py-2.5 text-sm font-semibold text-dark hover:brightness-95"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat {store.name}
              </a>
              <a
                href={store.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold text-dark hover:border-dark"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Buka Google Maps
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
