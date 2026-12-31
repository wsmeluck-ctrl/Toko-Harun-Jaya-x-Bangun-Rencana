/**
 * Vercel Serverless Function (Node.js Runtime): POST /api/admin-stats
 */

import type { IncomingMessage, ServerResponse } from 'node:http';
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

function sendJson(res: ServerResponse, body: unknown, status: number) {
  const payload = JSON.stringify(body);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(payload);
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(Buffer.from(a), Buffer.from(b));
  } catch {
    return false;
  }
}

type Area = {
  id: string;
  label: string;
  p: number;
  l: number;
  t: number;
  luas: number;
  keliling: number;
};

type LogRow = {
  job_type: string;
  mode: string;
  tier: string;
  total_estimate: number;
  created_at: string;
  areas: Area[];
  cutout: {
    pintu: number;
    jendela: number;
    potongan_pintu: number;
    potongan_jendela: number;
  };
};

function ringkasDimensi(areas: unknown): { bidang: number; dimensi: string; luas: number } {
  if (!Array.isArray(areas) || areas.length === 0) return { bidang: 0, dimensi: '-', luas: 0 };
  const dims = areas
    .map((a) => {
      const o = a as { p?: number; l?: number };
      const p = typeof o?.p === 'number' ? o.p : null;
      const l = typeof o?.l === 'number' ? o.l : null;
      return p !== null && l !== null ? `${p}×${l}` : null;
    })
    .filter(Boolean) as string[];

  const bidang = areas.length;
  const dimensi = dims.length > 0 ? dims.join(' + ') + ' m' : `${bidang} bidang`;
  const luas = areas.reduce((s, a) => {
    const o = a as { luas?: number; p?: number; l?: number };
    if (typeof o?.luas === 'number') return s + o.luas;
    if (typeof o?.p === 'number' && typeof o?.l === 'number') return s + o.p * o.l;
    return s;
  }, 0);
  return { bidang, dimensi, luas };
}

function area(p: number, l: number, t = 2.5): Area {
  return {
    id: Math.random().toString(36).slice(2, 8),
    label: `${p}×${l}`,
    p,
    l,
    t,
    luas: p * l,
    keliling: 2 * (p + l),
  };
}

function iso(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAgo);
  return d.toISOString();
}

const DEMO: LogRow[] = [
  { job_type: 'keramik_lantai', mode: 'hitung', tier: 'standar', total_estimate: 2773700, created_at: iso(-2), areas: [area(3, 4)], cutout: { pintu: 1, jendela: 2, potongan_pintu: 1.8, potongan_jendela: 3.6 } },
  { job_type: 'keramik_lantai', mode: 'hitung', tier: 'hemat', total_estimate: 1850000, created_at: iso(-5), areas: [area(2, 2)], cutout: { pintu: 1, jendela: 0, potongan_pintu: 1.8, potongan_jendela: 0 } },
  { job_type: 'pengecatan', mode: 'budget', tier: 'standar', total_estimate: 950000, created_at: iso(-1), areas: [area(3, 4, 2.5)], cutout: { pintu: 1, jendela: 2, potongan_pintu: 1.8, potongan_jendela: 3.6 } },
  { job_type: 'pasangan_bata', mode: 'hitung', tier: 'premium', total_estimate: 4200000, created_at: iso(-3), areas: [area(4, 5, 3)], cutout: { pintu: 2, jendela: 1, potongan_pintu: 3.6, potongan_jendela: 1.8 } },
  { job_type: 'keramik_lantai', mode: 'hitung', tier: 'premium', total_estimate: 3100000, created_at: iso(-4), areas: [area(3, 3)], cutout: { pintu: 1, jendela: 1, potongan_pintu: 1.8, potongan_jendela: 1.8 } },
  { job_type: 'pengecatan', mode: 'hitung', tier: 'hemat', total_estimate: 620000, created_at: iso(-6), areas: [area(2, 3, 2.5)], cutout: { pintu: 1, jendela: 1, potongan_pintu: 1.8, potongan_jendela: 1.8 } },
  { job_type: 'pasangan_bata', mode: 'budget', tier: 'standar', total_estimate: 2900000, created_at: iso(-7), areas: [area(3, 4, 2.5)], cutout: { pintu: 1, jendela: 2, potongan_pintu: 1.8, potongan_jendela: 3.6 } },
  { job_type: 'keramik_lantai', mode: 'budget', tier: 'standar', total_estimate: 2100000, created_at: iso(-8), areas: [area(2.5, 3)], cutout: { pintu: 0, jendela: 1, potongan_pintu: 0, potongan_jendela: 1.8 } },
  { job_type: 'pengecatan', mode: 'hitung', tier: 'premium', total_estimate: 1350000, created_at: iso(-9), areas: [area(4, 4, 2.8)], cutout: { pintu: 2, jendela: 3, potongan_pintu: 3.6, potongan_jendela: 5.4 } },
  { job_type: 'pasangan_bata', mode: 'hitung', tier: 'hemat', total_estimate: 1980000, created_at: iso(-10), areas: [area(2, 4, 2.5)], cutout: { pintu: 1, jendela: 0, potongan_pintu: 1.8, potongan_jendela: 0 } },
  { job_type: 'keramik_lantai', mode: 'hitung', tier: 'standar', total_estimate: 2450000, created_at: iso(-11), areas: [area(1, 3)], cutout: { pintu: 0, jendela: 0, potongan_pintu: 0, potongan_jendela: 0 } },
  { job_type: 'pengecatan', mode: 'budget', tier: 'standar', total_estimate: 780000, created_at: iso(-12), areas: [area(2, 2, 2.4)], cutout: { pintu: 1, jendela: 1, potongan_pintu: 1.8, potongan_jendela: 1.8 } },
  { job_type: 'pasangan_bata', mode: 'hitung', tier: 'premium', total_estimate: 5100000, created_at: iso(-13), areas: [area(5, 6, 3)], cutout: { pintu: 2, jendela: 2, potongan_pintu: 3.6, potongan_jendela: 3.6 } },
  { job_type: 'keramik_lantai', mode: 'hitung', tier: 'hemat', total_estimate: 1600000, created_at: iso(-14), areas: [area(2, 3)], cutout: { pintu: 1, jendela: 1, potongan_pintu: 1.8, potongan_jendela: 1.8 } },
  { job_type: 'pengecatan', mode: 'hitung', tier: 'standar', total_estimate: 890000, created_at: iso(-15), areas: [area(3, 3, 2.5)], cutout: { pintu: 1, jendela: 2, potongan_pintu: 1.8, potongan_jendela: 3.6 } },
  { job_type: 'pasangan_bata', mode: 'budget', tier: 'hemat', total_estimate: 1750000, created_at: iso(-16), areas: [area(2.5, 4, 2.5)], cutout: { pintu: 1, jendela: 1, potongan_pintu: 1.8, potongan_jendela: 1.8 } },
  { job_type: 'keramik_lantai', mode: 'budget', tier: 'premium', total_estimate: 3300000, created_at: iso(-17), areas: [area(3.5, 4)], cutout: { pintu: 1, jendela: 2, potongan_pintu: 1.8, potongan_jendela: 3.6 } },
  { job_type: 'pengecatan', mode: 'hitung', tier: 'hemat', total_estimate: 540000, created_at: iso(-18), areas: [area(1.5, 2, 2.4)], cutout: { pintu: 0, jendela: 1, potongan_pintu: 0, potongan_jendela: 1.8 } },
  { job_type: 'pasangan_bata', mode: 'hitung', tier: 'standar', total_estimate: 2600000, created_at: iso(-19), areas: [area(3, 3.5, 2.5)], cutout: { pintu: 1, jendela: 1, potongan_pintu: 1.8, potongan_jendela: 1.8 } },
  { job_type: 'keramik_lantai', mode: 'hitung', tier: 'standar', total_estimate: 2250000, created_at: iso(-20), areas: [area(2, 2.5)], cutout: { pintu: 1, jendela: 0, potongan_pintu: 1.8, potongan_jendela: 0 } },
  { job_type: 'pengecatan', mode: 'budget', tier: 'premium', total_estimate: 1120000, created_at: iso(-21), areas: [area(2.5, 3, 2.5)], cutout: { pintu: 1, jendela: 1, potongan_pintu: 1.8, potongan_jendela: 1.8 } },
  { job_type: 'pasangan_bata', mode: 'hitung', tier: 'standar', total_estimate: 3050000, created_at: iso(-22), areas: [area(4, 4, 2.5)], cutout: { pintu: 2, jendela: 2, potongan_pintu: 3.6, potongan_jendela: 3.6 } },
];

function buildResponse(rows: LogRow[], demo: boolean) {
  const by_job_type: Record<string, number> = {};
  const by_tier: Record<string, number> = {};
  const by_mode: Record<string, number> = {};
  let totalEst = 0;
  let totalArea = 0;

  for (const row of rows) {
    const jt = row.job_type;
    const md = row.mode;
    const tr = row.tier;
    const te = Number(row.total_estimate ?? 0);
    const { luas } = ringkasDimensi(row.areas);

    by_job_type[jt] = (by_job_type[jt] ?? 0) + 1;
    by_tier[tr] = (by_tier[tr] ?? 0) + 1;
    by_mode[md] = (by_mode[md] ?? 0) + 1;
    totalEst += Number.isFinite(te) ? te : 0;
    totalArea += luas;
  }

  const total = rows.length;
  const recent = rows.slice(0, 20).map((row) => {
    const { bidang, dimensi, luas } = ringkasDimensi(row.areas);
    return {
      job_type: row.job_type,
      mode: row.mode,
      tier: row.tier,
      total_estimate: Number(row.total_estimate ?? 0),
      created_at: row.created_at,
      bidang,
      dimensi,
      luas,
      areas: row.areas,
      cutout: row.cutout,
    };
  });

  const insights: string[] = [];
  const topJob = Object.entries(by_job_type).sort((a, b) => b[1] - a[1])[0];
  if (topJob) {
    const label =
      topJob[0] === 'keramik_lantai'
        ? 'Keramik lantai'
        : topJob[0] === 'pengecatan'
          ? 'Pengecatan'
          : 'Pasangan bata';
    insights.push(`${label} paling sering dihitung (${topJob[1]} rencana) — pertimbangkan stok tambahan.`);
  }

  const topTier = Object.entries(by_tier).sort((a, b) => b[1] - a[1])[0];
  if (topTier && total > 0) {
    insights.push(`Tier ${topTier[0]} paling banyak dipilih (${Math.round((topTier[1] / total) * 100)}%).`);
  }

  const budgetCount = by_mode.budget ?? 0;
  if (budgetCount > 0) {
    insights.push(`${budgetCount} rencana dibuat dengan mode Budget-First.`);
  }

  const keramikCount = by_job_type.keramik_lantai ?? 0;
  if (keramikCount >= 3) {
    insights.push('Semen Gresik 40 kg sering diminta bersama Pasir Pasang pada rencana pasangan bata.');
  }

  if (insights.length < 3) {
    insights.push('Data agregat dari kalkulator pelanggan; tidak menyimpan data pribadi.');
  }

  return {
    total,
    by_job_type,
    by_tier,
    by_mode,
    avg_total: total > 0 ? totalEst / total : 0,
    total_value: totalEst,
    avg_area: total > 0 ? totalArea / total : 0,
    recent,
    insights,
    demo,
  };
}

function firstHeader(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

type NodeRequest = IncomingMessage & { body?: unknown };

export default async function handler(req: NodeRequest, res: ServerResponse) {
  if (req.method !== 'POST') {
    return sendJson(res, { ok: false, error: 'method_not_allowed', code: 'method_not_allowed' }, 405);
  }

  const forwarded = firstHeader(req.headers['x-forwarded-for']);
  const realIp = firstHeader(req.headers['x-real-ip']);
  const ip = forwarded?.split(',')[0]?.trim() || realIp || 'unknown';

  if (rateLimited(ip)) {
    return sendJson(res, { ok: false, error: 'rate_limited', code: 'rate_limited' }, 429);
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return sendJson(res, { ok: false, error: 'admin_not_configured', code: 'admin_not_configured' }, 500);
  }

  let body: unknown = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }

  const fromBody =
    body && typeof body === 'object' ? (body as { password?: unknown }).password : undefined;
  const fromHeader = firstHeader(req.headers['x-admin-password']);
  const supplied = typeof fromBody === 'string' ? fromBody : fromHeader;

  if (typeof supplied !== 'string' || !safeEqual(supplied, adminPassword)) {
    return sendJson(res, { ok: false, error: 'unauthorized', code: 'unauthorized' }, 401);
  }

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const missing: string[] = [];
  if (!url) missing.push('SUPABASE_URL');
  if (!serviceKey) missing.push('SUPABASE_SERVICE_ROLE_KEY');

  if (missing.length > 0) {
    return sendJson(
      res,
      { ok: false, error: 'supabase_env_missing', code: 'supabase_env_missing', missing },
      500
    );
  }

  const supabase = createClient(url!, serviceKey!, { auth: { persistSession: false } });

  try {
    const all: LogRow[] = [];
    const PAGE = 1000;
    let offset = 0;

    while (true) {
      const { data, error } = await supabase
        .from('log_kalkulator')
        .select('job_type, mode, tier, total_estimate, created_at, areas, cutout')
        .order('created_at', { ascending: false })
        .range(offset, offset + PAGE - 1);

      if (error) {
        return sendJson(res, { ok: false, error: 'backend_unavailable', code: 'backend_unavailable' }, 503);
      }

      const rows = (data ?? []) as Array<Record<string, unknown>>;
      for (const r of rows) {
        all.push({
          job_type: String(r.job_type ?? 'unknown'),
          mode: String(r.mode ?? 'hitung'),
          tier: String(r.tier ?? 'standar'),
          total_estimate: Number(r.total_estimate ?? 0),
          created_at: String(r.created_at ?? new Date().toISOString()),
          areas: (r.areas as Area[]) ?? [],
          cutout:
            (r.cutout as LogRow['cutout']) ?? {
              pintu: 0,
              jendela: 0,
              potongan_pintu: 0,
              potongan_jendela: 0,
            },
        });
      }

      if (rows.length < PAGE) break;
      offset += PAGE;
      if (offset > 100000) break;
    }

    if (all.length === 0) {
      return sendJson(res, { ok: true, data: buildResponse(DEMO, true) }, 200);
    }

    return sendJson(res, { ok: true, data: buildResponse(all, false) }, 200);
  } catch {
    return sendJson(res, { ok: false, error: 'backend_unavailable', code: 'backend_unavailable' }, 503);
  }
}
