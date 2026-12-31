import { useStore } from '@/services/store';

export default function Footer() {
  const store = useStore();
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 md:flex-row md:items-start md:justify-between md:px-6">
        <div>
          <p className="font-heading font-bold text-dark">BangunRencana</p>
          <p className="mt-1 text-sm text-muted">
            Rencanakan renovasi, hitung materialnya, kirim ke toko.
          </p>
        </div>
        <div className="max-w-md text-sm text-muted">
          <p>Estimasi berdasarkan asumsi. Harga final dikonfirmasi via WhatsApp.</p>
          <p className="mt-2">
            © 2026 {store.name}. Dibuat untuk VibeIT 2026.
          </p>
        </div>
      </div>
    </footer>
  );
}
