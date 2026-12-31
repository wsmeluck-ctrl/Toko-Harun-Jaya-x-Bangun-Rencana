/**
 * Vercel Serverless Function: POST /api/admin-store
 * Update info toko (service_role).
 */

import { createClient } from '@supabase/supabase-js';
import { timingSafeEqual } from 'node:crypto';

const RATE_LIMIT = 20;
const WINDOW_MS = 60_000;
const buckets = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  for (const [k, v] of buckets) {
    const recent = v.filter((t) => now - t < WINDOW_MS);
    if (recent.length === 0) buckets.delete(k);
    else buckets.set(k, recent);
  }
  const recent = buckets.get(ip) ?? [];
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

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(Buffer.from(a), Buffer.from(b));
  } catch {
    return false;
  }
}

function clean(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t.length > 0 ? t : null;
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed', code: 'method_not_allowed' }, 405);

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';

  if (rateLimited(ip)) return json({ ok: false, error: 'rate_limited', code: 'rate_limited' }, 429);

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) return json({ ok: false, error: 'admin_not_configured', code: 'admin_not_configured' }, 500);

  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const o = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const fromBody = typeof o.password === 'string' ? o.password : undefined;
  const fromHeader = request.headers.get('x-admin-password');
  const supplied = fromBody ?? fromHeader;

  if (typeof supplied !== 'string' || !safeEqual(supplied, adminPassword)) {
    return json({ ok: false, error: 'unauthorized', code: 'unauthorized' }, 401);
  }

  const name = clean(o.name);
  const address = clean(o.address);
  const whatsappRaw = clean(o.whatsapp);
  const hours = clean(o.hours);
  const area = clean(o.area);
  const maps_url = clean(o.maps_url);
  if (!name || !address || !whatsappRaw || !hours || !area || !maps_url) {
    return json({ error: 'invalid_payload' }, 400);
  }
  const whatsapp = whatsappRaw.replace(/\D/g, '');
  if (whatsapp.length < 8) return json({ error: 'invalid_payload' }, 400);

  const cover_url = typeof o.cover_url === 'string' ? o.cover_url : null;
  const gallery_urls = Array.isArray(o.gallery_urls) ? o.gallery_urls.filter((x) => typeof x === 'string') : null;

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const missing: string[] = [];
  if (!url) missing.push('SUPABASE_URL');
  if (!serviceKey) missing.push('SUPABASE_SERVICE_ROLE_KEY');
  if (missing.length > 0) return json({ ok: false, error: 'supabase_env_missing', code: 'supabase_env_missing', missing }, 500);

  const supabase = createClient(url!, serviceKey!, { auth: { persistSession: false } });

  try {
    const row: Record<string, unknown> = { id: 'harun-jaya', name, address, whatsapp, hours, area, maps_url };
    if (cover_url !== null) row.cover_url = cover_url;
    if (gallery_urls !== null) row.gallery_urls = gallery_urls;
    const { error } = await supabase.from('store').upsert(row, { onConflict: 'id' });
    if (error) return json({ ok: false, error: 'update_failed', code: 'update_failed' }, 500);
    return json({ ok: true }, 200);
  } catch {
    return json({ ok: false, error: 'backend_unavailable', code: 'backend_unavailable' }, 503);
  }
}