/**
 * Vercel Serverless Function: POST /api/admin-products
 * Admin CRUD produk (service_role).
 * Actions: 'list' | 'upsert' | 'deactivate' | 'activate' | 'delete'
 */

import { createClient } from '@supabase/supabase-js';
import { timingSafeEqual } from 'node:crypto';

const RATE_LIMIT = 30;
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

const STATUSES = new Set(['simulation', 'confirmed', 'unavailable']);
const STOCK_STATUSES = new Set(['ready', 'preorder', 'check_wa']);
const WIRE = new Set(['semen', 'bata', 'keramik', 'cat', 'besi', 'pipa', 'pasir', 'lainnya']);

function cleanStr(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t.length > 0 ? t : null;
}

function cleanArr(v: unknown): string[] | null {
  if (!Array.isArray(v)) return null;
  return v.filter((x) => typeof x === 'string').map((x) => String(x).trim()).filter(Boolean);
}

function cleanTier(v: unknown): { hemat?: number; standar?: number; premium?: number } | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const out: { hemat?: number; standar?: number; premium?: number } = {};
  for (const k of ['hemat', 'standar', 'premium'] as const) {
    const n = o[k];
    if (typeof n === 'number' && Number.isFinite(n) && n >= 0) out[k] = n;
  }
  return Object.keys(out).length > 0 ? out : null;
}

async function nextId(supabase: any): Promise<string> {
  const { data } = await supabase.from('produk').select('id');
  const nums = (data ?? [])
    .map((r: { id?: string }) => r?.id)
    .filter((x: unknown): x is string => typeof x === 'string')
    .map((id: string) => {
      const m = id.match(/^P-(\d+)$/);
      return m ? parseInt(m[1], 10) : 0;
    });
  const max = nums.length > 0 ? Math.max(...nums) : 0;
  return `P-${String(max + 1).padStart(2, '0')}`;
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
  const supplied = typeof o.password === 'string' ? o.password : request.headers.get('x-admin-password');
  if (typeof supplied !== 'string' || !safeEqual(supplied, adminPassword)) {
    return json({ ok: false, error: 'unauthorized', code: 'unauthorized' }, 401);
  }

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const missing: string[] = [];
  if (!url) missing.push('SUPABASE_URL');
  if (!serviceKey) missing.push('SUPABASE_SERVICE_ROLE_KEY');
  if (missing.length > 0) return json({ ok: false, error: 'supabase_env_missing', code: 'supabase_env_missing', missing }, 500);

  const supabase = createClient(url!, serviceKey!, { auth: { persistSession: false } });

  const action = typeof o.action === 'string' ? o.action : 'upsert';

  try {
    // LIST
    if (action === 'list') {
      const { data, error } = await supabase
        .from('produk')
        .select('id,name,category,unit,price,price_status,description,image_url,stock_status,is_active,updated_at,specs,fungsi,wireframe_kind,related_ids,tier_prices,spec')
        .order('id');
      if (error) return json({ ok: false, error: 'list_failed', code: 'list_failed' }, 500);
      return json({ ok: true, data: data ?? [] }, 200);
    }

    // DELETE (hard)
    if (action === 'delete') {
      const id = typeof o.id === 'string' ? o.id.trim() : '';
      if (!id) return json({ ok: false, error: 'invalid_payload', code: 'invalid_payload' }, 400);
      const { error } = await supabase.from('produk').delete().eq('id', id);
      if (error) return json({ ok: false, error: 'delete_failed', code: 'delete_failed' }, 500);
      return json({ ok: true }, 200);
    }

    // ACTIVATE / DEACTIVATE
    if (action === 'activate' || action === 'deactivate') {
      const id = typeof o.id === 'string' ? o.id.trim() : '';
      if (!id) return json({ ok: false, error: 'invalid_payload', code: 'invalid_payload' }, 400);
      const { error } = await supabase
        .from('produk')
        .update({ is_active: action === 'activate', updated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) return json({ ok: false, error: 'update_failed', code: 'update_failed' }, 500);
      return json({ ok: true }, 200);
    }

    // UPSERT (create or update)
    // id optional -> create
    let id = typeof o.id === 'string' ? o.id.trim() : '';
    const name = cleanStr(o.name);
    const category = cleanStr(o.category);
    const unit = cleanStr(o.unit);
    const description = typeof o.description === 'string' ? o.description : '';
    const priceRaw = o.price;
    const price = typeof priceRaw === 'number' && Number.isFinite(priceRaw) && priceRaw >= 0 ? priceRaw : null;
    const price_status = typeof o.price_status === 'string' && STATUSES.has(o.price_status) ? o.price_status : 'simulation';
    const stock_status = typeof o.stock_status === 'string' && STOCK_STATUSES.has(o.stock_status) ? o.stock_status : null;
    const specs = cleanArr(o.specs);
    const fungsi = cleanStr(o.fungsi);
    const wireframe_kind = typeof o.wireframe_kind === 'string' && WIRE.has(o.wireframe_kind) ? o.wireframe_kind : null;
    const related_ids = cleanArr(o.related_ids);
    const image_url = typeof o.image_url === 'string' ? o.image_url : null;
    const tier_prices = cleanTier(o.tier_prices);
    const spec = cleanStr(o.spec);
    const is_active = typeof o.is_active === 'boolean' ? o.is_active : true;

    if (!name || !category || !unit || price === null) {
      return json({ ok: false, error: 'invalid_payload', code: 'invalid_payload' }, 400);
    }

    const isNew = id === '';
    if (isNew) {
      id = await nextId(supabase);
    }

    const row: Record<string, unknown> = {
      id,
      name,
      category,
      unit,
      price,
      price_status,
      description,
      stock_status,
      specs: specs ?? [],
      fungsi,
      wireframe_kind,
      related_ids: related_ids ?? [],
      image_url,
      tier_prices,
      spec,
      is_active,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('produk').upsert(row, { onConflict: 'id' });
    if (error) return json({ ok: false, error: 'upsert_failed', code: 'upsert_failed', detail: error.message }, 500);
    return json({ ok: true, id }, 200);
  } catch (e) {
    return json({ ok: false, error: 'backend_unavailable', code: 'backend_unavailable', detail: String(e) }, 503);
  }
}
