/**
 * Vercel Serverless Function: POST /api/log
 * Menyimpan log kalkulator ke Supabase (tabel log_kalkulator) via service_role.
 * Env server-side: SUPABASE_SERVICE_ROLE_KEY (tanpa VITE_) + URL Supabase.
 */

import { createClient } from '@supabase/supabase-js';

const ALLOWED_FIELDS = new Set([
  'job_type',
  'mode',
  'areas',
  'cutout',
  'tier',
  'total_estimate',
  'budget_max',
]);

const JOB_TYPES = new Set(['keramik_lantai', 'pengecatan', 'pasangan_bata']);
const MODES = new Set(['hitung', 'budget']);
const TIERS = new Set(['hemat', 'standar', 'premium']);

const RATE_LIMIT = 10;
const WINDOW_MS = 60_000;
const buckets = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (buckets.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    buckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  buckets.set(ip, recent);
  return false;
}

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function validArea(a: unknown): boolean {
  if (!a || typeof a !== 'object') return false;
  const o = a as Record<string, unknown>;
  if (!isFiniteNumber(o.p) || (o.p as number) < 0) return false;
  if (!isFiniteNumber(o.l) || (o.l as number) < 0) return false;
  if (o.t !== undefined && (!isFiniteNumber(o.t) || (o.t as number) < 0)) return false;
  return true;
}

function validCutout(c: unknown): boolean {
  if (!c || typeof c !== 'object') return false;
  const o = c as Record<string, unknown>;
  const allowed = new Set(['pintu', 'jendela', 'potongan_pintu', 'potongan_jendela']);
  for (const k of Object.keys(o)) {
    if (!allowed.has(k)) return false;
    if (!isFiniteNumber(o[k]) || (o[k] as number) < 0) return false;
  }
  if (!isFiniteNumber(o.pintu)) return false;
  if (!isFiniteNumber(o.jendela)) return false;
  return true;
}

function validPayload(body: unknown): { ok: true; data: Record<string, unknown> } | { ok: false } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false };
  const o = body as Record<string, unknown>;

  for (const k of Object.keys(o)) {
    if (!ALLOWED_FIELDS.has(k)) return { ok: false };
  }

  if (typeof o.job_type !== 'string' || !JOB_TYPES.has(o.job_type)) return { ok: false };
  if (typeof o.mode !== 'string' || !MODES.has(o.mode)) return { ok: false };
  if (typeof o.tier !== 'string' || !TIERS.has(o.tier)) return { ok: false };

  if (!Array.isArray(o.areas) || o.areas.length === 0) return { ok: false };
  if (!o.areas.every(validArea)) return { ok: false };

  if (!validCutout(o.cutout)) return { ok: false };

  if (!isFiniteNumber(o.total_estimate) || (o.total_estimate as number) < 0) return { ok: false };

  if (o.budget_max !== undefined) {
    if (!isFiniteNumber(o.budget_max) || (o.budget_max as number) < 0) return { ok: false };
  }

  return { ok: true, data: o };
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return json({ error: 'method_not_allowed' }, 405);
  }

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';

  if (rateLimited(ip)) {
    return json({ error: 'rate_limited' }, 429);
  }

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return json({ error: 'not_configured' }, 500);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }

  const v = validPayload(body);
  if (!v.ok) {
    return json({ error: 'invalid_payload' }, 400);
  }

  const d = v.data;
  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

  try {
    const { error } = await supabase.from('log_kalkulator').insert({
      job_type: d.job_type,
      mode: d.mode,
      areas: d.areas,
      cutout: d.cutout,
      tier: d.tier,
      total_estimate: d.total_estimate,
      budget_max: d.budget_max ?? null,
    });

    if (error) {
      return json({ error: 'insert_failed' }, 500);
    }
    return json({ ok: true }, 201);
  } catch {
    return json({ error: 'server_error' }, 500);
  }
}
