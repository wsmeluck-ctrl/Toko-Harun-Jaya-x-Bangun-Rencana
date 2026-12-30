import { store } from '@/data/store';
import type { CalculationResult } from '@/types';

const rupiah = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
const angka = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });

/** 52000 → "Rp 52.000" */
export function formatRp(n: number): string {
  return `Rp ${rupiah.format(Math.round(n))}`;
}

/** 2.5 → "2,5", 3 → "3" */
export function formatQty(n: number): string {
  return angka.format(n);
}

/** "0812-3456-7890" / "+62 812 3456 7890" / "6281234567890" → "6281234567890" */
export function formatWA(nomor: string): string {
  const digits = nomor.replace(/\D/g, '');
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

export function formatDimensi(result: CalculationResult): string {
  const { p, l, t } = result.dimensions;
  if (result.job_type === 'keramik_lantai') {
    return `Lantai ${formatQty(p)} × ${formatQty(l)} m`;
  }
  return `Dinding ${formatQty(p)} × ${formatQty(t ?? 2.5)} m · ruangan ${formatQty(p)} × ${formatQty(l)} m`;
}

/** Luas yang dipakai rumus: lantai (p × l) atau dinding (p × t). */
export function luasHitung(result: CalculationResult): number {
  if (result.job_type === 'keramik_lantai') return result.area;
  return result.dimensions.p * (result.dimensions.t ?? 2.5);
}

/** Daftar belanja versi teks biasa (untuk clipboard). */
export function formatDaftarTeks(result: CalculationResult): string {
  const lines: string[] = [];
  lines.push(`${result.job_label} — ${formatDimensi(result)}`);
  result.materials.forEach((m, i) => {
    lines.push(`${i + 1}. ${m.name} - ${formatQty(m.quantity)} ${m.unit} - ${formatRp(m.subtotal)}`);
  });
  lines.push(`Total estimasi: ${formatRp(result.total)}`);
  lines.push('Harga simulasi, konfirmasi ke Toko Harun Jaya.');
  return lines.join('\n');
}

/** Pesan WhatsApp siap kirim. */
export function formatPesanWA(result: CalculationResult): string {
  const lines: string[] = [];
  lines.push(`Halo ${store.name}, saya mau tanya material untuk rencana renovasi:`);
  lines.push('');
  lines.push(`*${result.job_label}*`);
  lines.push(`Ukuran: ${formatDimensi(result)}`);
  if (result.job_type === 'keramik_lantai') {
    lines.push(`Luas lantai: ${formatQty(result.area)} m²`);
  } else {
    lines.push(`Luas dinding: ${formatQty(luasHitung(result))} m²`);
  }
  lines.push('');
  lines.push('Daftar belanja (estimasi):');
  result.materials.forEach((m, i) => {
    lines.push(`${i + 1}. ${m.name} - ${formatQty(m.quantity)} ${m.unit} - ${formatRp(m.subtotal)}`);
  });
  lines.push('');
  lines.push(`Total estimasi: *${formatRp(result.total)}*`);
  lines.push('');
  lines.push('Catatan: ini estimasi dari kalkulator. Mohon konfirmasi ketersediaan dan harga final.');
  lines.push('Terima kasih.');
  return lines.join('\n');
}

/** https://wa.me/62...?text=... */
export function buatTautanWA(teks: string): string {
  return `https://wa.me/${formatWA(store.whatsapp)}?text=${encodeURIComponent(teks)}`;
}
