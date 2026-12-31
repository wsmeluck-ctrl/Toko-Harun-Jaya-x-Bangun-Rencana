import { getStore } from '@/services/store';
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

/**
 * Label dimensi ringkas.
 * - Lantai: "Lantai 3 × 4 m"
 * - Dinding: "Dinding 4 sisi · (3+4)×2×2,5 m · Luas 35 m²"
 */
export function formatDimensi(result: CalculationResult): string {
  const { p, l, t } = result.dimensions;
  if (result.jumlah_bidang > 1) {
    if (result.job_type === 'keramik_lantai') {
      return `Lantai ${result.jumlah_bidang} bidang · total ${formatQty(result.area)} m²`;
    }
    return `Dinding 4 sisi ${result.jumlah_bidang} bidang · total luas ${formatQty(result.breakdown.luas)} m²`;
  }
  if (result.job_type === 'keramik_lantai') {
    return `Lantai ${formatQty(p)} × ${formatQty(l)} m`;
  }
  return `Dinding 4 sisi · (${formatQty(p)}+${formatQty(l)})×2×${formatQty(t ?? 2.5)} m · Luas ${formatQty(result.breakdown.luas)} m²`;
}

/** Rincian per bidang untuk multi-bidang. Kosong bila hanya 1 bidang. */
export function formatBidang(result: CalculationResult): string[] {
  if (result.jumlah_bidang <= 1) return [];
  const dinding = result.job_type !== 'keramik_lantai';
  return result.areas.map((a, i) => {
    const nama = a.label || `Bidang ${i + 1}`;
    const ukuran = dinding
      ? `${formatQty(a.p)} × ${formatQty(a.l)} m · t ${formatQty(a.t)} m`
      : `${formatQty(a.p)} × ${formatQty(a.l)} m`;
    return `${nama}: ${ukuran} = ${formatQty(a.luas)} m²`;
  });
}

/**
 * Rincian pengurangan pintu/jendela. Null bila tidak ada bukaan.
 * Contoh: "Luas 35 m² − 2 pintu (3,6 m²) − 1 jendela (1,2 m²) = 30,2 m²"
 */
export function formatLuasEfektif(result: CalculationResult): string | null {
  const b = result.breakdown;
  if (b.kind !== 'dinding' || (b.pintu === 0 && b.jendela === 0)) return null;
  const parts = [`Luas ${formatQty(b.luas)} m²`];
  if (b.pintu > 0) parts.push(`− ${b.pintu} pintu (${formatQty(b.potongan_pintu)} m²)`);
  if (b.jendela > 0) parts.push(`− ${b.jendela} jendela (${formatQty(b.potongan_jendela)} m²)`);
  return `${parts.join(' ')} = ${formatQty(b.efektif)} m²`;
}

/** Luas acuan rumus: luas lantai (p × l) atau luas dinding efektif 4 sisi. */
export function luasHitung(result: CalculationResult): number {
  return result.area;
}

/** Daftar belanja versi teks biasa (untuk clipboard). */
export function formatDaftarTeks(result: CalculationResult): string {
  const lines: string[] = [];
  lines.push(`${result.job_label} — ${formatDimensi(result)}`);
  lines.push(...formatBidang(result));
  const potongan = formatLuasEfektif(result);
  if (potongan) lines.push(potongan);
  result.materials.forEach((m, i) => {
    lines.push(`${i + 1}. ${m.name} - ${formatQty(m.quantity)} ${m.unit} - ${formatRp(m.subtotal)}`);
  });
  lines.push(`Total estimasi: ${formatRp(result.total)}`);
  lines.push('Harga simulasi, konfirmasi ke Toko Harun Jaya.');
  return lines.join('\n');
}

export type OrderInfo = { nama?: string; pengiriman?: 'ambil' | 'antar'; alamat?: string };

/** Pesan WhatsApp siap kirim. */
export function formatPesanWA(result: CalculationResult, order?: OrderInfo): string {
  const lines: string[] = [];
  lines.push(`Halo ${getStore().name}, saya mau tanya material untuk rencana renovasi:`);
  lines.push('');
  lines.push(`*${result.job_label}*`);
  lines.push(`Ukuran: ${formatDimensi(result)}`);
  formatBidang(result).forEach((b) => lines.push(`- ${b}`));
  const potongan = formatLuasEfektif(result);
  if (potongan) lines.push(potongan);
  if (result.job_type === 'keramik_lantai') {
    lines.push(`Luas lantai: ${formatQty(result.area)} m²`);
  } else {
    lines.push(`Luas dinding efektif: ${formatQty(luasHitung(result))} m²`);
  }
  lines.push('');
  lines.push('Daftar belanja (estimasi):');
  result.materials.forEach((m, i) => {
    lines.push(`${i + 1}. ${m.name} - ${formatQty(m.quantity)} ${m.unit} - ${formatRp(m.subtotal)}`);
  });
  lines.push('');
  lines.push(`Total estimasi: *${formatRp(result.total)}*`);
  if (order?.nama?.trim()) lines.push(`Nama pemesan: ${order.nama.trim()}`);
  if (order?.pengiriman) {
    lines.push(`Pengiriman: ${order.pengiriman === 'antar' ? 'Minta diantar' : 'Ambil sendiri'}`);
  }
  if (order?.pengiriman === 'antar' && order?.alamat?.trim()) {
    lines.push(`Alamat kirim: ${order.alamat.trim()}`);
  }
  lines.push('');
  lines.push('Catatan: Harga final & ongkir dikonfirmasi Toko Harun Jaya via WhatsApp.');
  lines.push('Terima kasih.');
  return lines.join('\n');
}

/** https://wa.me/62...?text=... */
export function buatTautanWA(teks: string): string {
  return `https://wa.me/${formatWA(getStore().whatsapp)}?text=${encodeURIComponent(teks)}`;
}

const fmtTanggal = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});
const fmtJam = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' });

/** Tanggal cetak nota: "30 Des 2026, 17.45" */
export function formatTanggalCetak(d: Date = new Date()): string {
  return `${fmtTanggal.format(d)}, ${fmtJam.format(d)}`;
}

/** Nomor seri nota deterministik dari isi hitungan: "EST-2026-877" */
export function nomorSeri(result: CalculationResult): string {
  const jobKode: Record<CalculationResult['job_type'], number> = {
    keramik_lantai: 1,
    pengecatan: 2,
    pasangan_bata: 3,
  };
  const tierKode = result.tier === 'hemat' ? 1 : result.tier === 'premium' ? 3 : 2;
  const angka =
    ((jobKode[result.job_type] * 131 +
      Math.round(result.breakdown.efektif * 10) +
      tierKode * 17) %
      900) +
    100;
  return `EST-2026-${String(angka).padStart(3, '0')}`;
}
