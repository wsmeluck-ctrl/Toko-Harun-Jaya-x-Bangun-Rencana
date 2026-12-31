import { createClient } from '@supabase/supabase-js';
import { timingSafeEqual } from 'node:crypto';

const RATE_LIMIT = 10;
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

const SCOPES = new Set(['product', 'bundle', 'store', 'store-gallery']);
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed', code: 'method_not_allowed' }, 405);

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';

  if (rateLimited(ip)) return json({ error: 'rate_limited' }, 429);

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

  const scope = typeof o.scope === 'string' ? o.scope : '';
  const id = typeof o.id === 'string' ? o.id.trim() : '';
  const dataUrl = typeof o.dataUrl === 'string' ? o.dataUrl : '';
  const mime = typeof o.mime === 'string' ? o.mime : '';

  if (!SCOPES.has(scope) || !dataUrl) return json({ ok: false, error: 'invalid_payload', code: 'invalid_payload' }, 400);
  if (!ALLOWED_MIME.has(mime)) return json({ ok: false, error: 'invalid_mime', code: 'invalid_mime' }, 400);

  // parse base64
  const match = dataUrl.match(/^data:(image\/[a-z+]+);base64,(.+)$/);
  if (!match) return json({ ok: false, error: 'invalid_data', code: 'invalid_data' }, 400);
  const parsedMime = match[1];
  if (parsedMime !== mime) return json({ ok: false, error: 'mime_mismatch', code: 'mime_mismatch' }, 400);
  const buf = Buffer.from(match[2], 'base64');
  if (buf.length > 350 * 1024) return json({ ok: false, error: 'file_too_large', code: 'file_too_large' }, 413);

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const missing: string[] = [];
  if (!url) missing.push('SUPABASE_URL');
  if (!serviceKey) missing.push('SUPABASE_SERVICE_ROLE_KEY');
  if (missing.length > 0) return json({ ok: false, error: 'supabase_env_missing', code: 'supabase_env_missing', missing }, 500);

  const supabase = createClient(url!, serviceKey!, { auth: { persistSession: false } });
  const bucket = 'bangunrencana-images';
  const ext = mime === 'image/webp' ? 'webp' : mime === 'image/png' ? 'png' : 'jpg';
  const ts = Date.now();
  let path = '';
  if (scope === 'product') path = `products/${id}-${ts}.${ext}`;
  else if (scope === 'bundle') path = `bundles/${id}-${ts}.${ext}`;
  else if (scope === 'store') path = `store/cover-${ts}.${ext}`;
  else path = `store/gallery-${ts}.${ext}`;

  try {
    const { error: upErr } = await supabase.storage.from(bucket).upload(path, buf, {
      contentType: mime,
      upsert: false,
    });
    if (upErr) return json({ ok: false, error: 'upload_failed', code: 'upload_failed' }, 500);

    const { data: pub } = supabase.storage.from(bucket).getPublicUrl(path);
    const publicUrl = pub?.publicUrl;
    if (!publicUrl) return json({ ok: false, error: 'url_failed', code: 'url_failed' }, 500);

    // update DB columns
    if (scope === 'product' && id) {
      await supabase.from('produk').update({ image_url: publicUrl, image_updated_at: new Date().toISOString() }).eq('id', id);
    } else if (scope === 'store') {
      await supabase.from('store').upsert({ id: 'harun-jaya', cover_url: publicUrl }, { onConflict: 'id' });
    } else if (scope === 'store-gallery') {
      // append to gallery_urls
      const { data: row } = await supabase.from('store').select('gallery_urls').eq('id', 'harun-jaya').maybeSingle();
      const cur = Array.isArray((row as any)?.gallery_urls) ? (row as any).gallery_urls : [];
      const next = [...cur, publicUrl].slice(0, 3);
      await supabase.from('store').upsert({ id: 'harun-jaya', gallery_urls: next }, { onConflict: 'id' });
    }

    return json({ url: publicUrl, path }, 200);
  } catch {
    return json({ ok: false, error: 'backend_unavailable', code: 'backend_unavailable' }, 503);
  }
}
