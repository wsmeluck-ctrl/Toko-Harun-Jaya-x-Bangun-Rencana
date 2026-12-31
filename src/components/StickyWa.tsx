import { MessageCircle } from 'lucide-react';
import { useStore } from '@/services/store';
import { buatTautanWA } from '@/utils/format';

/** CTA WhatsApp yang menempel di kanan bawah, hanya di layar kecil. */
export default function StickyWa() {
  const store = useStore();
  const wa = buatTautanWA(`Halo ${store.name}, saya mau tanya material untuk renovasi.`);

  return (
    <a
      href={wa}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat ${store.name} via WhatsApp`}
      data-press
      className="no-print fixed bottom-4 right-4 z-40 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1da851] bg-wa px-4 py-3 text-sm font-semibold text-dark shadow-sm active:border-b-2 active:border-[#1da851] md:hidden"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      Chat Toko
    </a>
  );
}
