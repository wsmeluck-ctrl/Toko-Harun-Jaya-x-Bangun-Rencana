import type { Product, CartItem } from '@/types';
import type { Store } from '@/services/store';

export function formatWaNumber(raw: string): string {
  let n = raw.trim().replace(/[^0-9+]/g, '');
  if (n.startsWith('+')) n = n.slice(1);
  if (n.startsWith('0')) n = '62' + n.slice(1);
  if (!n.startsWith('62')) n = '62' + n;
  return n;
}

export function buildProductInquiryMessage(product: Product, qty = 1): string {
  return `Halo Toko Harun Jaya, saya mau tanya stok & harga: ${product.name} (${product.id}) — ${qty} ${product.unit}`;
}

export function buildCartMessage(items: CartItem[], store: Store): string {
  const lines: string[] = [];
  lines.push(`Halo ${store.name}, saya mau pesan material berikut:`);
  lines.push('');
  for (const it of items) {
    const sub = it.qty * it.unitPrice;
    lines.push(`- ${it.name} (${it.productId}) — ${it.qty} ${it.unit} — Rp ${sub.toLocaleString('id-ID')}`);
  }
  const total = items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
  lines.push('');
  lines.push(`Total estimasi: Rp ${total.toLocaleString('id-ID')}`);
  lines.push('');
  lines.push('Catatan: harga masih simulasi, mohon konfirmasi ketersediaan & harga final via WhatsApp.');
  return lines.join('\n');
}

export function openWhatsApp(rawNumber: string, message: string): boolean {
  const win = window.open(
    'https://wa.me/' + formatWaNumber(rawNumber) + '?text=' + encodeURIComponent(message),
    '_blank',
    'noopener,noreferrer'
  );
  return Boolean(win);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
