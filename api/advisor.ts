/**
 * Vercel Serverless Function: POST /api/advisor
 * Body: { "text": "cerita renovasi dari pelanggan" }
 * Env: GEMINI_API_KEY (atur di Vercel, JANGAN pakai awalan VITE_)
 *
 * AI hanya membaca cerita dan mengubahnya jadi parameter ukuran.
 * AI TIDAK menghitung jumlah material atau harga. Itu tugas kalkulator.
 */

type AdvisorResult = {
  job_type: 'keramik_lantai' | 'pengecatan' | 'pasangan_bata' | null;
  p: number | null;
  l: number | null;
  t: number | null;
  balasan: string;
};

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
};

const JOBS = ['keramik_lantai', 'pengecatan', 'pasangan_bata'] as const;
const MODEL = 'gemini-2.0-flash';
const MAX_TEXT = 500;

const SYSTEM_PROMPT = `Kamu adalah asisten renovasi untuk Toko Harun Jaya, toko bangunan di Klaten.
Tugasmu HANYA membaca cerita pelanggan dan mengubahnya menjadi parameter ukuran. JANGAN menghitung jumlah material, dus, sak, kaleng, atau harga. Hitungan dilakukan kalkulator terpisah.

Pekerjaan yang didukung:
- "keramik_lantai": keramik atau ubin lantai, misalnya "lantai kamar mandi 2x2". Butuh p (panjang, meter) dan l (lebar, meter).
- "pengecatan": mengecat dinding. Butuh p (panjang dinding, meter), l (lebar ruangan, meter), t (tinggi dinding, meter).
- "pasangan_bata": pasang bata, tembok, atau dinding baru. Butuh p (panjang dinding, meter), l (lebar ruangan, meter), t (tinggi dinding, meter).

Aturan:
- Jika tinggi tidak disebut untuk pengecatan atau pasangan bata, isi t dengan 2.5.
- Jika ukuran belum disebut, isi null untuk angka yang belum ada.
- Jika pengguna hanya menyebut satu angka (misalnya "dinding 3 meter"), anggap itu p.
- Jawab HANYA JSON valid dengan bentuk: {"job_type": "keramik_lantai" | "pengecatan" | "pasangan_bata" | null, "p": number | null, "l": number | null, "t": number | null, "balasan": string}
- "balasan" berisi 1-2 kalimat bahasa Indonesia yang sopan, tanpa hasil hitungan dan tanpa harga. Jika ada angka yang null, sebutkan ukuran apa yang masih kurang.`;

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

function angkaValid(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= 200 ? v : null;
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
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  const job =
    typeof d.job_type === 'string' && (JOBS as readonly string[]).includes(d.job_type)
      ? (d.job_type as AdvisorResult['job_type'])
      : null;
  return {
    job_type: job,
    p: angkaValid(d.p),
    l: angkaValid(d.l),
    t: angkaValid(d.t),
    balasan: typeof d.balasan === 'string' ? d.balasan.slice(0, 400) : '',
  };
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return json({ error: 'method_not_allowed' }, 405);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return json({ error: 'not_configured' }, 503);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }

  const text =
    body && typeof body === 'object' && typeof (body as { text?: unknown }).text === 'string'
      ? (body as { text: string }).text.trim()
      : '';

  if (text.length < 5) return json({ error: 'too_short' }, 400);
  if (text.length > MAX_TEXT) return json({ error: 'too_long' }, 400);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ role: 'user', parts: [{ text }] }],
          generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
        }),
      }
    );

    if (!res.ok) {
      return json({ error: 'upstream_error' }, 502);
    }

    const data = (await res.json()) as GeminiResponse;
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const parsed = parseAdvisorJson(raw);
    if (!parsed) {
      return json({ error: 'bad_response' }, 502);
    }
    return json(parsed, 200);
  } catch {
    return json({ error: 'timeout' }, 504);
  } finally {
    clearTimeout(timeout);
  }
}
