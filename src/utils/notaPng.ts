import { getStore } from '@/services/store';
import {
  formatBidang,
  formatDimensi,
  formatQty,
  formatRp,
  formatTanggalCetak,
  nomorSeri,
} from '@/utils/format';
import type { CalculationResult } from '@/types';

const MONO = 'ui-monospace, Menlo, Consolas, monospace';
const SANS = 'Inter, Arial, Helvetica, sans-serif';

function esc(teks: string): string {
  return teks
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function barisTeks(
  x: number,
  y: number,
  teks: string,
  opsi: { size?: number; weight?: number; fill?: string; anchor?: string; font?: string } = {}
): string {
  const size = opsi.size ?? 14;
  const weight = opsi.weight ?? 400;
  const fill = opsi.fill ?? '#1F2937';
  const anchor = opsi.anchor ?? 'start';
  const font = opsi.font ?? SANS;
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(
    teks
  )}</text>`;
}

/**
 * Nota dalam bentuk SVG mandiri (siap diubah ke PNG lewat Canvas).
 * Semua teks di-escape. Tidak memakai gambar/font eksternal.
 */
export function buatSvgNota(result: CalculationResult): string {
  const W = 720;
  const pad = 44;
  const kanan = W - pad;
  const bagian: string[] = [];
  let y = 0;

  // Kop toko
  bagian.push(
    `<rect width="${W}" height="100%" fill="#FFFFFF"/>`,
    `<rect x="12" y="12" width="${W - 24}" height="100%" fill="none" stroke="#1F2937" stroke-width="2" rx="2"/>`
  );
  y = 68;
  bagian.push(
    barisTeks(pad, y, getStore().name, { size: 26, weight: 700 }),
    barisTeks(pad, y + 22, getStore().address, { size: 13, fill: '#6B7280' }),
    barisTeks(kanan, y - 8, 'NOTA ESTIMASI', {
      size: 13,
      weight: 700,
      anchor: 'end',
      font: MONO,
      fill: '#EA580C',
    }),
    barisTeks(kanan, y + 12, `No. ${nomorSeri(result)}`, {
      size: 12,
      anchor: 'end',
      font: MONO,
      fill: '#374151',
    }),
    barisTeks(kanan, y + 28, `Paket ${result.tier}`, {
      size: 12,
      anchor: 'end',
      font: MONO,
      fill: '#6B7280',
    }),
    `<line x1="${pad}" y1="124" x2="${kanan}" y2="124" stroke="#D6D3CD" stroke-width="1" stroke-dasharray="5 4"/>`
  );

  // Pekerjaan + dimensi
  y = 162;
  bagian.push(
    barisTeks(pad, y, result.job_label, { size: 20, weight: 700 }),
    barisTeks(pad, y + 24, formatDimensi(result), { size: 13, font: MONO, fill: '#374151' })
  );
  y += 46;

  for (const baris of formatBidang(result)) {
    bagian.push(
      barisTeks(pad, y, `- ${baris}`, { size: 12, font: MONO, fill: '#374151' })
    );
    y += 18;
  }

  const luasTeks =
    result.job_type === 'keramik_lantai'
      ? `Luas lantai: ${formatQty(result.area)} m²`
      : `Luas dinding efektif: ${formatQty(result.area)} m²`;
  bagian.push(barisTeks(pad, y + 4, luasTeks, { size: 13, fill: '#6B7280' }));
  y += 34;

  bagian.push(
    `<line x1="${pad}" y1="${y}" x2="${kanan}" y2="${y}" stroke="#1F2937" stroke-width="1"/>`
  );
  y += 26;

  // Daftar material
  for (const m of result.materials) {
    bagian.push(
      barisTeks(pad, y, m.name, { size: 15, weight: 600 }),
      barisTeks(kanan, y, formatRp(m.subtotal), {
        size: 15,
        weight: 700,
        anchor: 'end',
        font: MONO,
      }),
      barisTeks(
        pad,
        y + 17,
        `${formatQty(m.quantity)} ${m.unit} × ${formatRp(m.unit_price)} / ${m.unit}`,
        { size: 11, font: MONO, fill: '#6B7280' }
      ),
      `<line x1="${pad}" y1="${y + 28}" x2="${kanan}" y2="${y + 28}" stroke="#E5E7EB" stroke-width="1" stroke-dasharray="3 3"/>`
    );
    y += 42;
  }

  // Total
  y += 4;
  bagian.push(
    `<rect x="${pad}" y="${y}" width="${kanan - pad}" height="52" fill="#FFF7ED"/>`,
    `<rect x="${pad}" y="${y}" width="6" height="52" fill="#F97316"/>`,
    barisTeks(pad + 20, y + 32, 'Total estimasi', { size: 16, weight: 600 }),
    barisTeks(kanan - 16, y + 34, formatRp(result.total), {
      size: 24,
      weight: 700,
      anchor: 'end',
      font: MONO,
    })
  );
  y += 78;

  if (result.job_type !== 'pengecatan') {
    bagian.push(
      barisTeks(
        pad,
        y,
        `Cadangan waste ${formatQty(result.waste * 100)}% · estimasi, bukan harga final`,
        { size: 11, fill: '#6B7280' }
      )
    );
    y += 20;
  }
  bagian.push(
    barisTeks(
      pad,
      y,
      'Harga dan ketersediaan dikonfirmasi via WhatsApp.',
      { size: 11, fill: '#6B7280' }
    )
  );
  y += 26;
  bagian.push(
    `<line x1="${pad}" y1="${y}" x2="${kanan}" y2="${y}" stroke="#D6D3CD" stroke-width="1" stroke-dasharray="4 4"/>`
  );
  y += 20;
  bagian.push(
    barisTeks(pad, y, `Dicetak ${formatTanggalCetak()}`, {
      size: 10,
      font: MONO,
      fill: '#6B7280',
    }),
    barisTeks(kanan, y, `No. ${nomorSeri(result)} · Rev A`, {
      size: 10,
      anchor: 'end',
      font: MONO,
      fill: '#6B7280',
    })
  );

  const H = y + 44;
  const isi = bagian
    .slice(2)
    .join('\n')
    .replace('height="100%"', `height="${H - 24}"`);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
${bagian[0]}
${bagian[1].replace('height="100%"', `height="${H - 24}"`)}
${isi}
</svg>`;
}

/** SVG nota → Blob PNG lewat Canvas. Skala 2 untuk hasil tajam. */
export async function svgKePngBlob(svg: string, skala = 2): Promise<Blob> {
  const w = 720;
  const cocok = /height="(\d+(?:\.\d+)?)"/.exec(svg);
  const h = cocok ? Number(cocok[1]) : 1000;
  const url = URL.createObjectURL(
    new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  );
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => reject(new Error('Gagal memuat gambar nota.'));
      im.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * skala);
    canvas.height = Math.round(h * skala);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas tidak tersedia.');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Gagal membuat PNG.'))),
        'image/png'
      );
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
