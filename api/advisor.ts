/**
 * Vercel Serverless Function: POST /api/advisor
 * Body: { "prompt": "cerita renovasi dari pelanggan" }
 * Env: GEMINI_API_KEY  (server-side, JANGAN pakai awalan VITE_)
 *      GEMINI_MODEL    (opsional; default gemini-2.0-flash)
 *
 * AI hanya membaca cerita dan mengekstrak parameter ukuran (termasuk multi-bidang).
 * AI TIDAK menghitung jumlah material atau harga. Itu tugas kalkulator (engine.ts).
 * Timeout Gemini: 5 detik. Error → { error, fallback: "manual_form" } status 500.
 */

export type AdvisorJob = 'keramik_lantai' | 'pengecatan' | 'pasangan_bata' | 'unknown';

export type AdvisorArea = { p: number; l: number; t?: number | null };

export type AdvisorResult = {
  job_type: AdvisorJob;
  areas: AdvisorArea[];
  cutout: { pintu: number; jendela: number };
  confidence: number;
  needs_more_info: boolean;
  missing_fields: string[];
  rekomendasi: string[];
};

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
};

const JOBS: AdvisorJob[] = ['keramik_lantai', 'pengecatan', 'pasangan_bata', 'unknown'];
const MODEL_DEFAULT = 'gemini-2.0-flash';
const MODEL_CADANGAN = 'gemini-3.5-flash-lite';
const TIMEOUT_MS = 5000;
const MAX_PROMPT = 500;
const MAX_AREAS = 4;
const INVALID = Symbol('invalid');

const SYSTEM_PROMPT = `Kamu adalah asisten renovasi untuk Toko Harun Jaya, toko bangunan di Klaten.
Tugasmu HANYA membaca cerita pelanggan dan mengekstrak parameter ukuran. JANGAN menghitung jumlah material, dus, sak, kaleng, bata, atau harga. Hitungan dilakukan kalkulator terpisah.

Pekerjaan yang didukung:
- "keramik_lantai": keramik atau ubin lantai. Butuh panjang dan lebar lantai (satu atau beberapa bidang).
- "pengecatan": mengecat dinding. Butuh panjang ruangan, lebar ruangan, tinggi dinding.
- "pasangan_bata": pasang bata, tembok, atau dinding baru. Butuh panjang ruangan, lebar ruangan, tinggi dinding.
- "unknown": jika jenis pekerjaan tidak jelas.

Aturan:
- Semua ukuran dalam meter. Tulisan "3x4" berarti panjang 3, lebar 4.
- Jika pelanggan menyebut beberapa ruangan/bidang, buat array areas terpisah (maks 4).
- Jika tinggi dinding tidak disebut untuk pengecatan atau pasangan bata, isi tinggi dengan 2.5.
- Jika jumlah pintu atau jendela tidak disebut, isi 0.
- Isi null untuk angka yang tidak disebut dan tulis nama field-nya di missing_fields ("panjang", "lebar", "tinggi").
- confidence adalah angka 0 sampai 1.
- needs_more_info bernilai true bila masih ada dimensi wajib yang null.
- rekomendasi adalah daftar 3 sampai 5 bahan pendukung yang sering dipakai (nama bahan saja, tanpa jumlah, satuan, atau harga). Jangan hitung jumlah material.
- Jawab HANYA JSON valid dengan bentuk:
{"job_type":"keramik_lantai"|"pengecatan"|"pasangan_bata"|"unknown","areas":[{"p":number,"l":number,"t":number|null}],"cutout":{"pintu":number,"jendela":number},"confidence":number,"needs_more_info":boolean,"missing_fields":string[],"rekomendasi":string[]}`;

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

function errorResponse(error: string, status: number): Response {
  return json({ error, fallback: 'manual_form' }, status);
}

function bacaAngka(v: unknown): number | null | typeof INVALID {
  if (v === undefined || v === null) return null;
  if (typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= 200) return v;
  return INVALID;
}

function bacaBukaan(v: unknown): number | typeof INVALID {
  if (v === undefined || v === null) return 0;
  if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 50) return v;
  return INVALID;
}

function bacaArea(v: unknown): AdvisorArea | typeof INVALID {
  if (!v || typeof v !== 'object') return INVALID;
  const o = v as Record<string, unknown>;
  const p = bacaAngka(o.p);
  const l = bacaAngka(o.l);
  let t = bacaAngka(o.t);
  if (p === INVALID || l === INVALID || t === INVALID) return INVALID;
  if (t === null) t = null;
  return { p: p as number, l: l as number, t };
}

/** Validasi JSON dari Gemini sebelum dikirim ke klien. Null = tidak valid. */
export function normalisasiSaran(data: unknown): AdvisorResult | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;

  const job: AdvisorJob = JOBS.includes(d.job_type as AdvisorJob)
    ? (d.job_type as AdvisorJob)
    : 'unknown';

  if (!Array.isArray(d.areas) || d.areas.length === 0) return null;
  if (d.areas.length > MAX_AREAS) return null;

  const areas: AdvisorArea[] = [];
  for (const a of d.areas) {
    const parsed = bacaArea(a);
    if (parsed === INVALID) return null;
    areas.push(parsed as AdvisorArea);
  }

  const cutoutRaw = d.cutout && typeof d.cutout === 'object' ? d.cutout : {};
  const co = cutoutRaw as Record<string, unknown>;
  const pintu = bacaBukaan(co.pintu);
  const jendela = bacaBukaan(co.jendela);
  if (pintu === INVALID || jendela === INVALID) return null;

  // Tinggi default 2,5 m untuk pekerjaan dinding bila tidak disebut.
  if (job === 'pengecatan' || job === 'pasangan_bata') {
    for (const a of areas) {
      if (a.t === null) a.t = 2.5;
    }
  }

  const confidenceRaw =
    typeof d.confidence === 'number' && Number.isFinite(d.confidence) ? d.confidence : 0;
  const confidence = Math.min(1, Math.max(0, confidenceRaw));

  const missingRaw = Array.isArray(d.missing_fields) ? d.missing_fields : [];
  const missing = missingRaw
    .filter((x): x is string => typeof x === 'string')
    .slice(0, 8);

  const needs_more_info = d.needs_more_info === true;

  const rekomendasiRaw = Array.isArray(d.rekomendasi) ? d.rekomendasi : [];
  const rekomendasi = rekomendasiRaw
    .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
    .map((x) => x.trim())
    .slice(0, 6);

  return {
    job_type: job,
    areas,
    cutout: { pintu: pintu as number, jendela: jendela as number },
    confidence,
    needs_more_info,
    missing_fields: missing,
    rekomendasi,
  };
}

function parseAdvisorJson(raw: string): AdvisorResult | null {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?/i, '')
    .replace(/```$/, '')
    .trim();
  let data: unknown;
  try {
    data = JSON.parse(cleaned);
  } catch {
    return null;
  }
  return normalisasiSaran(data);
}

function daftarModel(): string[] {
  const utama = process.env.GEMINI_MODEL?.trim() || MODEL_DEFAULT;
  return Array.from(new Set([utama, MODEL_CADANGAN]));
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return errorResponse('method_not_allowed', 405);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return errorResponse('not_configured', 500);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('bad_request', 400);
  }

  const prompt =
    body && typeof body === 'object' && typeof (body as { prompt?: unknown }).prompt === 'string'
      ? (body as { prompt: string }).prompt.trim()
      : '';

  if (prompt.length < 5) return errorResponse('prompt_too_short', 400);
  if (prompt.length > MAX_PROMPT) return errorResponse('prompt_too_long', 400);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    let lastError = 'upstream_error';

    for (const model of daftarModel()) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model
        )}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.1, responseMimeType: 'application/json' },
          }),
        }
      );

      if (!res.ok) {
        lastError = res.status === 404 ? 'model_unavailable' : 'upstream_error';
        continue;
      }

      const data = (await res.json()) as GeminiResponse;
      const raw =
        data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
      const parsed = parseAdvisorJson(raw);
      if (!parsed) {
        lastError = 'bad_response';
        continue;
      }
      return json(parsed, 200);
    }

    return errorResponse(lastError, 500);
  } catch {
    return errorResponse('timeout', 500);
  } finally {
    clearTimeout(timeout);
  }
}
