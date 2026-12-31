import { formatRp } from '@/utils/format';

export type ZonaKirim = 'dalam_jatinom' | 'klaten_kota' | 'luar_klaten';

export type DataZona = {
  id: ZonaKirim;
  label: string;
  estimasi: number;
};

/** Estimasi ongkir lokal (simulasi). Konfirmasi via WhatsApp. */
export const ZONA_KIRIM: DataZona[] = [
  { id: 'dalam_jatinom', label: 'Dalam Jatinom', estimasi: 10000 },
  { id: 'klaten_kota', label: 'Klaten Kota', estimasi: 25000 },
  { id: 'luar_klaten', label: 'Luar Klaten', estimasi: 50000 },
];

export const ZONA_DEFAULT: ZonaKirim = 'dalam_jatinom';

export function cariZona(zona: ZonaKirim): DataZona {
  return ZONA_KIRIM.find((z) => z.id === zona) ?? ZONA_KIRIM[0];
}

export function ongkirUntuk(zona: ZonaKirim): number {
  return cariZona(zona).estimasi;
}

/** "Ongkir estimasi: Rp 10.000 (konfirmasi via WA)" */
export function labelOngkir(zona: ZonaKirim): string {
  return `Ongkir estimasi: ${formatRp(ongkirUntuk(zona))} (konfirmasi via WA)`;
}
