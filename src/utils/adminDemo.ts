type Recent = {
  job_type: string;
  mode: string;
  tier: string;
  total_estimate: number;
  created_at: string;
  bidang: number;
  dimensi: string;
  luas: number;
  areas?: unknown;
  cutout?: { pintu: number; jendela: number; potongan_pintu?: number; potongan_jendela?: number };
};

export const DEMO_LOGS_KEY = 'bangunrencana_logs_demo';
export const LOGS_KEY_EXISTING = 'bangunrencana_log';

type LogEntry = {
  job_type: string;
  mode: string;
  tier: string;
  total_estimate: number;
  created_at: string;
  areas: { p: number; l: number; t?: number; luas?: number }[];
  cutout?: { pintu: number; jendela: number; potongan_pintu?: number; potongan_jendela?: number };
};

function ringkasDimensi(areas: unknown): { bidang: number; dimensi: string; luas: number } {
  if (!Array.isArray(areas) || areas.length === 0) return { bidang: 0, dimensi: '-', luas: 0 };
  const dims = areas.map((a) => {
    const o = a as { p?: number; l?: number };
    const p = typeof o?.p === 'number' ? o.p : null;
    const l = typeof o?.l === 'number' ? o.l : null;
    return p !== null && l !== null ? `${p}×${l}` : null;
  }).filter(Boolean) as string[];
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

export function seedDemoLogs(count = 18): LogEntry[] {
  const jobTypes = ['keramik_lantai', 'pengecatan', 'pasangan_bata'];
  const tiers = ['hemat', 'standar', 'premium'];
  const now = Date.now();
  const logs: LogEntry[] = [];
  for (let i = 0; i < count; i++) {
    const jt = jobTypes[i % jobTypes.length];
    const tier = tiers[(i * 2) % tiers.length];
    const mode = i % 3 === 0 ? 'budget' : 'hitung';
    const p = 2 + (i % 3);
    const l = 2 + ((i + 1) % 3);
    const t = jt === 'keramik_lantai' ? undefined : 2.5;
    const total = (jt === 'keramik_lantai' ? 65000 : jt === 'pengecatan' ? 120000 : 900) * (3 + (i % 5));
    logs.push({
      job_type: jt,
      mode,
      tier,
      total_estimate: total,
      created_at: new Date(now - i * 86400000 * 0.8).toISOString(),
      areas: [{ p, l, t, luas: p * l }],
      cutout: { pintu: 1, jendela: 1, potongan_pintu: 1.8, potongan_jendela: 1.8 },
    });
  }
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(DEMO_LOGS_KEY, JSON.stringify(logs));
    }
  } catch {
    // abaikan
  }
  return logs;
}

export function readDemoLogs(): LogEntry[] {
  try {
    if (typeof window === 'undefined') return [];
    for (const key of [DEMO_LOGS_KEY, LOGS_KEY_EXISTING]) {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed as LogEntry[];
    }
  } catch {
    // abaikan
  }
  return [];
}

export function buildDemoDataFromLogs(): any {
  // dynamic import avoided; replicate type via any
  const logs = readDemoLogs();
  if (logs.length === 0) return null;

  const by_job_type: Record<string, number> = {};
  const by_tier: Record<string, number> = {};
  const by_mode: Record<string, number> = {};
  let totalEst = 0;
  let totalArea = 0;
  const recent: Recent[] = [];

  for (const row of logs) {
    const { bidang, dimensi, luas } = ringkasDimensi(row.areas);
    by_job_type[row.job_type] = (by_job_type[row.job_type] ?? 0) + 1;
    by_tier[row.tier] = (by_tier[row.tier] ?? 0) + 1;
    by_mode[row.mode] = (by_mode[row.mode] ?? 0) + 1;
    totalEst += Number(row.total_estimate ?? 0);
    totalArea += luas;
    recent.push({
      job_type: row.job_type,
      mode: row.mode,
      tier: row.tier,
      total_estimate: Number(row.total_estimate ?? 0),
      created_at: row.created_at,
      bidang,
      dimensi,
      luas,
      areas: row.areas,
      cutout: row.cutout ?? { pintu: 0, jendela: 0, potongan_pintu: 0, potongan_jendela: 0 },
    });
  }

  const total = logs.length;
  const topJob = Object.entries(by_job_type).sort((a, b) => b[1] - a[1])[0];
  const insights: string[] = [];
  if (topJob) {
    const label = topJob[0] === 'keramik_lantai' ? 'Keramik lantai' : topJob[0] === 'pengecatan' ? 'Pengecatan' : 'Pasangan bata';
    insights.push(`${label} paling sering dihitung (${topJob[1]} rencana) — pertimbangkan stok tambahan.`);
  }
  const topTier = Object.entries(by_tier).sort((a, b) => b[1] - a[1])[0];
  if (topTier && total > 0) {
    insights.push(`Tier ${topTier[0]} paling banyak dipilih (${Math.round((topTier[1] / total) * 100)}%).`);
  }
  const budgetCount = by_mode.budget ?? 0;
  if (budgetCount > 0) insights.push(`${budgetCount} rencana dibuat dengan mode Budget-First.`);
  if (insights.length < 3) insights.push('Data agregat dari kalkulator pelanggan; tidak menyimpan data pribadi.');

  return {
    total,
    by_job_type,
    by_tier,
    by_mode,
    avg_total: total > 0 ? totalEst / total : 0,
    total_value: totalEst,
    avg_area: total > 0 ? totalArea / total : 0,
    recent: recent.slice(0, 20),
    insights,
    demo: true,
  } as any;
}