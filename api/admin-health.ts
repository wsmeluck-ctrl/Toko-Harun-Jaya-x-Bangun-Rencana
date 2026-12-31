import { createClient } from '@supabase/supabase-js';
import { timingSafeEqual } from 'node:crypto';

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

function envStatus() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const adminPw = process.env.ADMIN_PASSWORD;
  return {
    admin_password: Boolean(adminPw),
    supabase_url: Boolean(url),
    service_role_key: Boolean(serviceKey),
    gemini_api_key: Boolean(process.env.GEMINI_API_KEY),
  };
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method === 'GET') {
    return json({ ok: true, env: envStatus() }, 200);
  }
  if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed', code: 'method_not_allowed' }, 405);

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
  if (missing.length > 0) {
    return json({ ok: false, error: 'supabase_env_missing', code: 'supabase_env_missing', missing, env: envStatus() }, 500);
  }

  const supabase = createClient(url!, serviceKey!, { auth: { persistSession: false } });
  let reachable = false;
  let detail = '';
  try {
    const { error } = await supabase.from('store').select('id').limit(1);
    if (error) {
      // try log table
      const { error: e2 } = await supabase.from('log_kalkulator').select('id').limit(1);
      if (e2) {
        reachable = false;
        detail = e2.message;
      } else {
        reachable = true;
      }
    } else {
      reachable = true;
    }
  } catch (e) {
    reachable = false;
    detail = String(e);
  }

  return json({ ok: true, env: envStatus(), supabase_reachable: reachable, detail: reachable ? '' : detail }, 200);
}