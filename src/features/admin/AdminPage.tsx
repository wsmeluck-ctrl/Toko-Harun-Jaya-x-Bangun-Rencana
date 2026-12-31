import { useEffect, useRef, useState } from 'react';
import { LoaderCircle, LogOut, RefreshCw, TriangleAlert, Package, Store, ClipboardList, Printer } from 'lucide-react';
import { useToast } from '@/components/ToastProvider';
import { missingClientEnv } from '@/lib/supabase';
import { adminFetch, mapAdminError } from '@/utils/adminFetch';
import { seedDemoLogs, buildDemoDataFromLogs } from '@/utils/adminDemo';
import { fetchStore, setStoreLocal } from '@/services/store';
import { compressImage, revokePreview } from '@/utils/imageUpload';
import type { Store as StoreType } from '@/services/store';
import AdminProducts from './AdminProducts';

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

type Data = {
  total: number;
  by_job_type: Record<string, number>;
  by_tier: Record<string, number>;
  by_mode: Record<string, number>;
  avg_total: number;
  total_value: number;
  avg_area: number;
  recent: Recent[];
  insights: string[];
  demo: boolean;
};

type Tab = 'log' | 'produk' | 'toko';

const JOB_LABEL: Record<string, string> = {
  keramik_lantai: 'Keramik Lantai',
  pengecatan: 'Pengecatan',
  pasangan_bata: 'Pasangan Bata',
};

function formatRp(n: number): string {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

function storagePathFromUrl(url: string): string {
  if (!url || url.startsWith('data:')) return '';
  try {
    const u = new URL(url);
    const marker = '/bangunrencana-images/';
    const idx = u.pathname.indexOf(marker);
    if (idx >= 0) return decodeURIComponent(u.pathname.slice(idx + marker.length));
  } catch {
    // abaikan
  }
  return '';
}

function waktuRelatif(s: string): string {
  const t = new Date(s).getTime();
  if (Number.isNaN(t)) return s;
  const diff = Date.now() - t;
  const menit = Math.floor(diff / 60000);
  if (menit < 1) return 'baru saja';
  if (menit < 60) return `${menit} menit lalu`;
  const jam = Math.floor(menit / 60);
  if (jam < 24) return `${jam} jam lalu`;
  const hari = Math.floor(jam / 24);
  if (hari === 1) return 'kemarin';
  if (hari < 7) return `${hari} hari lalu`;
  return new Date(s).toLocaleDateString('id-ID');
}

function BarDistribusi({ label, nilai, total }: { label: string; nilai: number; total: number }) {
  const pct = total > 0 ? Math.round((nilai / total) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="text-body">{label}</span>
        <span className="font-mono tabular-nums">{nilai} ({pct}%)</span>
      </div>
      <div className="h-2 w-full rounded-full bg-line">
        <div className="h-2 rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Kartu({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div className="rounded-lg border border-line bg-white p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums">{nilai}</p>
    </div>
  );
}

function Blok({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-line bg-white p-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      <div className="mt-3 space-y-3">{children}</div>
    </div>
  );
}

function makeDemoData(): Data {
  const jobTypes = ['keramik_lantai', 'pengecatan', 'pasangan_bata'];
  const tiers = ['hemat', 'standar', 'premium'];
  const modes = ['hitung', 'budget'];
  const recent: Recent[] = [];
  const by_job: Record<string, number> = {};
  const by_tier: Record<string, number> = {};
  const by_mode: Record<string, number> = {};
  let totalEst = 0;
  let totalArea = 0;
  const now = Date.now();
  for (let i = 0; i < 22; i++) {
    const jt = jobTypes[i % jobTypes.length];
    const tier = tiers[(i * 2) % tiers.length];
    const mode = modes[i % 2 === 0 ? 0 : 1];
    const dims = [
      { p: 2 + (i % 3), l: 2 + ((i + 1) % 3) },
    ];
    const luas = dims.reduce((s, d) => s + d.p * d.l, 0);
    const total = (jt === 'keramik_lantai' ? 65000 : jt === 'pengecatan' ? 120000 : 900) * (3 + (i % 5));
    recent.push({
      job_type: jt,
      mode,
      tier,
      total_estimate: total,
      created_at: new Date(now - i * 86400000 * 0.8).toISOString(),
      bidang: dims.length,
      dimensi: dims.map((d) => `${d.p}×${d.l}`).join(' + ') + ' m',
      luas,
      areas: dims.map((d, idx) => ({ id: `d${idx}`, label: `${d.p}×${d.l}`, p: d.p, l: d.l, t: 2.5, luas: d.p * d.l, keliling: 2 * (d.p + d.l) })),
      cutout: { pintu: 1, jendela: 1, potongan_pintu: 1.8, potongan_jendela: 1.8 },
    });
    by_job[jt] = (by_job[jt] ?? 0) + 1;
    by_tier[tier] = (by_tier[tier] ?? 0) + 1;
    by_mode[mode] = (by_mode[mode] ?? 0) + 1;
    totalEst += total;
    totalArea += luas;
  }
  const insights = [
    'Keramik lantai paling sering dihitung (8 rencana) — pertimbangkan stok tambahan.',
    'Tier standar paling banyak dipilih (45%).',
    '6 rencana dibuat dengan mode Budget-First.',
    'Semen Gresik 40 kg sering diminta bersama Pasir Pasang pada rencana pasangan bata.',
  ];
  return {
    total: recent.length,
    by_job_type: by_job,
    by_tier,
    by_mode,
    avg_total: totalEst / recent.length,
    total_value: totalEst,
    avg_area: totalArea / recent.length,
    recent,
    insights,
    demo: true,
  };
}

export default function AdminPage() {
  const toast = useToast();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const envMissing = missingClientEnv();
  const [data, setData] = useState<Data | null>(null);
  const [tab, setTab] = useState<Tab>('log');
  const [detail, setDetail] = useState<Recent | null>(null);
  const [jobFilter, setJobFilter] = useState('semua');
  const [tierFilter, setTierFilter] = useState('semua');
  const [modeFilter, setModeFilter] = useState('semua');
  const [search, setSearch] = useState('');
  const [storeForm, setStoreForm] = useState<StoreType>({ name: '', address: '', whatsapp: '', hours: '', area: '', maps_url: '', cover_url: '', gallery_urls: [] });
  const [storeSaving, setStoreSaving] = useState(false);
  const [storeUploading, setStoreUploading] = useState(false);
  const idleTimer = useRef<number | null>(null);

  function resetIdle() {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => {
      setData(null);
      setPassword('');
    }, 30 * 60 * 1000);
  }

  useEffect(() => {
    if (!data) return;
    resetIdle();
    const ev = () => resetIdle();
    window.addEventListener('mousemove', ev);
    window.addEventListener('keydown', ev);
    return () => {
      window.removeEventListener('mousemove', ev);
      window.removeEventListener('keydown', ev);
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
    };
  }, [data]);

  function activateDemo(generate: boolean) {
    if (generate) seedDemoLogs();
    const fromLogs = buildDemoDataFromLogs();
    setData(fromLogs ?? makeDemoData());
    setError('');
    setErrorCode('MODE_DEMO_LOCAL');
  }

  async function doLogin(pw: string) {
    if (loading) return;
    setLoading(true);
    setError('');
    setErrorCode('');
    try {
      const r = await adminFetch<Data>('/api/admin-stats', {
        method: 'POST',
        body: JSON.stringify({ password: pw }),
      });
      if (r.ok && r.data) {
        const payload = (r.data as { data?: Data })?.data ?? (r.data as Data);
        setData(payload);
        return;
      }
      const mapped = mapAdminError(r);
      setErrorCode(mapped.code);
      // fallback otomatis untuk backend tidak tersedia
      if (mapped.code === 'backend_unavailable' || mapped.code === 'API_404_NOT_FOUND' || mapped.code === 'API_NON_JSON' || mapped.code === 'NETWORK_ERROR' || mapped.code === 'TIMEOUT') {
        const fromLogs = buildDemoDataFromLogs();
        if (fromLogs) {
          setData(fromLogs);
          setError(mapped.message + ' Menampilkan data demo lokal.');
          return;
        }
        setError(mapped.message);
        return;
      }
      setError(mapped.message);
    } finally {
      setLoading(false);
    }
  }

  async function masuk(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await doLogin(password);
  }

  async function refresh() {
    if (!password || fetching) return;
    setFetching(true);
    setError('');
    setErrorCode('');
    try {
      const r = await adminFetch<Data>('/api/admin-stats', {
        method: 'POST',
        body: JSON.stringify({ password }),
      });
      if (r.ok && r.data) {
        const payload = (r.data as { data?: Data })?.data ?? (r.data as Data);
        setData(payload);
        return;
      }
      const mapped = mapAdminError(r);
      setErrorCode(mapped.code);
      if (mapped.code === 'unauthorized' || mapped.code === 'UNAUTHORIZED') {
        setData(null);
        setError('Sesi berakhir. Masukkan password lagi.');
        return;
      }
      if (mapped.code === 'backend_unavailable' || mapped.code === 'API_404_NOT_FOUND' || mapped.code === 'API_NON_JSON' || mapped.code === 'NETWORK_ERROR' || mapped.code === 'TIMEOUT') {
        const fromLogs = buildDemoDataFromLogs();
        if (fromLogs) {
          setData(fromLogs);
          setError(mapped.message + ' Menampilkan data demo lokal.');
          return;
        }
      }
      setError(mapped.message);
    } finally {
      setFetching(false);
    }
  }

  function logout() {
    setData(null);
    setPassword('');
    setError('');
    setErrorCode('');
  }

  // load store when tab toko
  useEffect(() => {
    if (!data || tab !== 'toko') return;
    fetchStore().then((s) => setStoreForm(s));
  }, [data, tab]);

  async function saveStore() {
    setStoreSaving(true);
    try {
      const res = await fetch('/api/admin-store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, ...storeForm, cover_url: storeForm.cover_url, gallery_urls: storeForm.gallery_urls }),
      });
      if (!res.ok) throw new Error('fail');
      setStoreLocal(storeForm);
      toast('Info toko tersimpan.');
    } catch {
      setStoreLocal(storeForm);
      toast('Tersimpan lokal (mode demo)');
    } finally {
      setStoreSaving(false);
    }
  }

  async function uploadStoreImage(file: File, scope: 'store' | 'store-gallery') {
    setStoreUploading(true);
    let compressed: Awaited<ReturnType<typeof compressImage>> | null = null;
    let dataUrl = '';
    try {
      compressed = await compressImage(file, 1600);
      const reader = new FileReader();
      dataUrl = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('read_fail'));
        reader.readAsDataURL(compressed!.blob);
      });
      const res = await fetch('/api/admin-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, scope, id: 'store', dataUrl, mime: compressed.blob.type }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error ?? 'upload_failed');
      if (scope === 'store') {
        setStoreForm((prev) => ({ ...prev, cover_url: json.url }));
      } else {
        setStoreForm((prev) => ({ ...prev, gallery_urls: [...(prev.gallery_urls ?? []), json.url].slice(0, 3) }));
      }
      revokePreview(compressed.previewUrl);
      toast('Foto tersimpan.');
    } catch {
      // fallback demo lokal
      if (dataUrl) {
        try {
          const key = 'bangunrencana_demo_images';
          const cur = JSON.parse(localStorage.getItem(key) || '{}');
          if (scope === 'store') {
            cur['store-cover'] = dataUrl;
            setStoreForm((prev) => ({ ...prev, cover_url: dataUrl }));
          } else {
            const idx = (storeForm.gallery_urls ?? []).length;
            cur[`store-gallery-${idx}`] = dataUrl;
            setStoreForm((prev) => ({ ...prev, gallery_urls: [...(prev.gallery_urls ?? []), dataUrl].slice(0, 3) }));
          }
          localStorage.setItem(key, JSON.stringify(cur));
          toast('Foto tersimpan lokal (demo).');
        } catch {
          toast('Gagal mengunggah foto.');
        }
      } else {
        toast('Gagal mengunggah foto.');
      }
      if (compressed) revokePreview(compressed.previewUrl);
    } finally {
      setStoreUploading(false);
    }
  }

  async function deleteStoreCover() {
    if (!storeForm.cover_url) return;
    if (!confirm('Hapus foto sampul toko?')) return;
    setStoreUploading(true);
    try {
      await fetch('/api/admin-delete-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, scope: 'store', id: 'store', path: storagePathFromUrl(storeForm.cover_url) }),
      });
      if (storeForm.cover_url.startsWith('data:')) {
        try {
          const key = 'bangunrencana_demo_images';
          const cur = JSON.parse(localStorage.getItem(key) || '{}');
          delete cur['store-cover'];
          localStorage.setItem(key, JSON.stringify(cur));
        } catch {
          // abaikan
        }
      }
      setStoreForm((prev) => ({ ...prev, cover_url: '' }));
      toast('Foto sampul dihapus.');
    } catch {
      try {
        const key = 'bangunrencana_demo_images';
        const cur = JSON.parse(localStorage.getItem(key) || '{}');
        delete cur['store-cover'];
        localStorage.setItem(key, JSON.stringify(cur));
      } catch {
        // abaikan
      }
      setStoreForm((prev) => ({ ...prev, cover_url: '' }));
      toast('Foto sampul dihapus (lokal).');
    } finally {
      setStoreUploading(false);
    }
  }

  async function uploadPatternImage(file: File, variant: 'polos' | 'garis' | 'diamond') {
    setStoreUploading(true);
    let compressed: Awaited<ReturnType<typeof compressImage>> | null = null;
    let dataUrl = '';
    try {
      compressed = await compressImage(file, 1200);
      const reader = new FileReader();
      dataUrl = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('read_fail'));
        reader.readAsDataURL(compressed!.blob);
      });
      const res = await fetch('/api/admin-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, scope: 'bundle', id: `pola-${variant}`, dataUrl, mime: compressed.blob.type }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error ?? 'upload_failed');
      try {
        const key = 'bangunrencana_demo_images';
        const cur = JSON.parse(localStorage.getItem(key) || '{}');
        cur[`pattern-${variant}`] = json.url;
        localStorage.setItem(key, JSON.stringify(cur));
      } catch {
        // abaikan
      }
      toast('Foto pola tersimpan.');
    } catch {
      if (dataUrl) {
        try {
          const key = 'bangunrencana_demo_images';
          const cur = JSON.parse(localStorage.getItem(key) || '{}');
          cur[`pattern-${variant}`] = dataUrl;
          localStorage.setItem(key, JSON.stringify(cur));
          toast('Foto pola tersimpan lokal (demo).');
        } catch {
          toast('Gagal menyimpan foto pola.');
        }
      } else {
        toast('Gagal menyimpan foto pola.');
      }
    } finally {
      if (compressed) revokePreview(compressed.previewUrl);
      setStoreUploading(false);
    }
  }

  async function deleteStoreGallery(url: string) {
    if (!url) return;
    if (!confirm('Hapus foto galeri?')) return;
    setStoreUploading(true);
    try {
      await fetch('/api/admin-delete-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, scope: 'store-gallery', id: 'store', path: storagePathFromUrl(url) }),
      });
      if (url.startsWith('data:')) {
        try {
          const key = 'bangunrencana_demo_images';
          const cur = JSON.parse(localStorage.getItem(key) || '{}');
          // hapus key yang nilainya sama
          for (const k of Object.keys(cur)) {
            if (cur[k] === url) delete cur[k];
          }
          localStorage.setItem(key, JSON.stringify(cur));
        } catch {
          // abaikan
        }
      }
      setStoreForm((prev) => ({ ...prev, gallery_urls: (prev.gallery_urls ?? []).filter((u) => u !== url) }));
      toast('Foto galeri dihapus.');
    } catch {
      setStoreForm((prev) => ({ ...prev, gallery_urls: (prev.gallery_urls ?? []).filter((u) => u !== url) }));
      toast('Foto galeri dihapus (lokal).');
    } finally {
      setStoreUploading(false);
    }
  }

  function salinRincian(r: Recent) {
    const text = [
      `Pekerjaan: ${JOB_LABEL[r.job_type] ?? r.job_type}`,
      `Mode: ${r.mode}`,
      `Tier: ${r.tier}`,
      `Dimensi: ${r.dimensi} (${r.bidang} bidang)`,
      `Total estimasi: ${formatRp(r.total_estimate)}`,
      `Waktu: ${new Date(r.created_at).toLocaleString('id-ID')}`,
    ].join('\n');
    navigator.clipboard?.writeText(text).then(() => toast('Rincian disalin.')).catch(() => {});
  }

  function cetakLaporan() {
    window.print();
  }

  if (loading && !data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="h-6 w-48 animate-pulse rounded bg-line" />
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg border border-line bg-white" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">ADMIN — TOKO HARUN JAYA</p>
        <h1 className="mt-2 text-2xl font-bold">Dashboard Pemilik Toko</h1>
        <p className="mt-2 text-sm text-muted">Dashboard ringkas pemilik toko. Data agregat dari kalkulator pelanggan.</p>
        {envMissing.length > 0 && (
          <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
            Konfigurasi client belum lengkap: {envMissing.join(', ')}. Set di environment hosting.
          </div>
        )}
        <form onSubmit={masuk} className="mt-6 space-y-4 rounded-lg border border-line bg-white p-6">
          <div>
            <label htmlFor="admin-password" className="block text-sm font-medium text-dark">Password</label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm text-dark"
              autoComplete="current-password"
              aria-invalid={!!error}
            />
          </div>
          {error && (
            <div role="alert" className="rounded-lg border border-error/30 bg-red-50 p-3 text-sm text-error">
              <p className="flex items-start gap-2">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {error}
              </p>
              {errorCode && errorCode !== 'MODE_DEMO_LOCAL' && (
                <p className="mt-1 font-mono text-xs opacity-70">Kode: {errorCode}</p>
              )}
            </div>
          )}
          <button
            type="submit"
            disabled={loading || password.length === 0}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-dark hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
            Masuk
          </button>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => { if (password) doLogin(password); }}
              disabled={loading || password.length === 0}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-dark hover:border-dark disabled:opacity-60"
            >
              Coba lagi
            </button>
            <button
              type="button"
              onClick={() => activateDemo(false)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-dark hover:border-dark"
            >
              Gunakan Mode Demo
            </button>
            <button
              type="button"
              onClick={() => activateDemo(true)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-dark hover:border-dark"
            >
              Isi Data Demo
            </button>
          </div>
        </form>
      </div>
    );
  }

  const total = data.total;
  const byJob = data.by_job_type;
  const byTier = data.by_tier;
  const byMode = data.by_mode;
  const totalMode = (byMode.hitung ?? 0) + (byMode.budget ?? 0);
  const topJob = Object.entries(byJob).sort((a, b) => b[1] - a[1])[0];
  const topTier = Object.entries(byTier).sort((a, b) => b[1] - a[1])[0];

  const filteredLogs = data.recent.filter((r) => {
    if (jobFilter !== 'semua' && r.job_type !== jobFilter) return false;
    if (tierFilter !== 'semua' && r.tier !== tierFilter) return false;
    if (modeFilter !== 'semua' && r.mode !== modeFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      if (!r.dimensi.toLowerCase().includes(q) && !(JOB_LABEL[r.job_type] ?? r.job_type).toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'log', label: 'Log Pelanggan', icon: <ClipboardList className="h-4 w-4" aria-hidden="true" /> },
    { id: 'produk', label: 'Produk & Harga', icon: <Package className="h-4 w-4" aria-hidden="true" /> },
    { id: 'toko', label: 'Info Toko', icon: <Store className="h-4 w-4" aria-hidden="true" /> },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted">ADMIN — TOKO HARUN JAYA</p>
          <h1 className="mt-1 text-2xl font-bold">
            {tab === 'log' && 'Log Pelanggan'}
            {tab === 'produk' && 'Produk & Harga'}
            {tab === 'toko' && 'Info Toko'}
          </h1>
          {data.demo && (
            <span className="mt-2 inline-block rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 font-mono text-xs text-amber-700">MODE DEMO (LOKAL)</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {data.demo && (
            <button
              type="button"
              onClick={() => setData(makeDemoData())}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-dark hover:border-dark"
            >
              Reset Demo
            </button>
          )}
          <button
            type="button"
            onClick={refresh}
            disabled={fetching}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-dark hover:border-dark disabled:opacity-60"
          >
            {fetching ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-4 w-4" aria-hidden="true" />}
            Refresh
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-body hover:text-dark"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Keluar
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-4 rounded-lg border border-error/30 bg-red-50 p-3 text-sm text-error">
          <p className="flex items-start gap-2">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
          {errorCode && errorCode !== 'MODE_DEMO_LOCAL' && (
            <p className="mt-1 font-mono text-xs opacity-70">Kode: {errorCode}</p>
          )}
        </div>
      )}

      {/* Panel atas: barang paling sering diminta + sinyal stok */}
      <div className="mt-6">
        <h2 className="text-lg font-semibold">Barang paling sering diminta + Sinyal Stok</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {data.insights.map((ins, i) => (
            <div key={i} className="rounded-lg border border-line bg-white p-4 font-mono text-sm text-dark">
              {ins}
            </div>
          ))}
        </div>
      </div>

      {/* Tengah: KPI & distribusi */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Kartu label="Total rencana dihitung" nilai={String(total)} />
        <Kartu label="Estimasi nilai material total" nilai={formatRp(data.total_value)} />
        <Kartu label="Preset/job_type terpopuler" nilai={topJob ? `${JOB_LABEL[topJob[0]] ?? topJob[0]} (${topJob[1]})` : '-'} />
        <Kartu label="Tier favorit" nilai={topTier ? `${topTier[0]} (${topTier[1]})` : '-'} />
        <Kartu label="Rata-rata luas" nilai={`${data.avg_area.toFixed(1)} m²`} />
        <Kartu label="Total rencana mode Budget-First" nilai={String(byMode.budget ?? 0)} />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Blok title="Distribusi Job Type">
          {Object.entries(byJob).map(([k, v]) => (
            <BarDistribusi key={k} label={JOB_LABEL[k] ?? k} nilai={v} total={total} />
          ))}
        </Blok>
        <Blok title="Distribusi Tier">
          {['hemat', 'standar', 'premium'].map((t) => (
            <BarDistribusi key={t} label={t.charAt(0).toUpperCase() + t.slice(1)} nilai={byTier[t] ?? 0} total={total} />
          ))}
        </Blok>
        <Blok title="Distribusi Mode">
          <BarDistribusi label="Hitung Kebutuhan" nilai={byMode.hitung ?? 0} total={totalMode} />
          <BarDistribusi label="Sesuaikan Budget" nilai={byMode.budget ?? 0} total={totalMode} />
        </Blok>
      </div>

      {/* Tabs bawah: log/produk/toko */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium ${tab === t.id ? 'border-primary bg-primary/10 text-dark' : 'border-line bg-white text-body hover:border-dark'}`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB LOG */}
      {tab === 'log' && (
        <div className="mt-6">
          <div className="flex flex-wrap gap-2">
            <select
              value={jobFilter}
              onChange={(e) => setJobFilter(e.target.value)}
              className="min-h-[44px] rounded-lg border border-line bg-white px-3 text-sm"
              aria-label="Filter job type"
            >
              <option value="semua">Semua pekerjaan</option>
              <option value="keramik_lantai">Keramik Lantai</option>
              <option value="pengecatan">Pengecatan</option>
              <option value="pasangan_bata">Pasangan Bata</option>
            </select>
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="min-h-[44px] rounded-lg border border-line bg-white px-3 text-sm"
              aria-label="Filter tier"
            >
              <option value="semua">Semua tier</option>
              <option value="hemat">Hemat</option>
              <option value="standar">Standar</option>
              <option value="premium">Premium</option>
            </select>
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              className="min-h-[44px] rounded-lg border border-line bg-white px-3 text-sm"
              aria-label="Filter mode"
            >
              <option value="semua">Semua mode</option>
              <option value="hitung">Hitung</option>
              <option value="budget">Budget</option>
            </select>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari dimensi/pekerjaan"
              className="min-h-[44px] flex-1 rounded-lg border border-line bg-white px-3 text-sm"
              aria-label="Cari log"
            />
            <button
              type="button"
              onClick={cetakLaporan}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-dark hover:border-dark"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Cetak Laporan Ringkas
            </button>
          </div>

          <div className="print-area mt-4">
            <h2 className="text-lg font-semibold">Laporan Ringkas Admin</h2>
            <p className="text-xs text-muted">Toko Harun Jaya · {new Date().toLocaleDateString('id-ID')}</p>
            <div className="mt-3 overflow-x-auto rounded-lg border border-line bg-white md:block hidden">
              <table className="min-w-full text-sm">
                <thead className="bg-background">
                  <tr>
                    <th className="px-3 py-2 text-left font-mono text-xs">Waktu</th>
                    <th className="px-3 py-2 text-left font-mono text-xs">Pekerjaan</th>
                    <th className="px-3 py-2 text-left font-mono text-xs">Dimensi/Bidang</th>
                    <th className="px-3 py-2 text-left font-mono text-xs">Tier</th>
                    <th className="px-3 py-2 text-left font-mono text-xs">Mode</th>
                    <th className="px-3 py-2 text-right font-mono text-xs">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((r, i) => (
                    <tr
                      key={i}
                      className="cursor-pointer border-t border-line hover:bg-background"
                      onClick={() => setDetail(r)}
                    >
                      <td className="px-3 py-2 tabular-nums">{waktuRelatif(r.created_at)}</td>
                      <td className="px-3 py-2">{JOB_LABEL[r.job_type] ?? r.job_type}</td>
                      <td className="px-3 py-2">{r.dimensi} ({r.bidang} bidang)</td>
                      <td className="px-3 py-2">{r.tier}</td>
                      <td className="px-3 py-2">{r.mode}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{formatRp(r.total_estimate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 space-y-3 md:hidden">
              {filteredLogs.map((r, i) => (
                <div
                  key={i}
                  className="cursor-pointer rounded-lg border border-line bg-white p-3 text-sm"
                  onClick={() => setDetail(r)}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{JOB_LABEL[r.job_type] ?? r.job_type}</span>
                    <span className="text-xs text-muted">{waktuRelatif(r.created_at)}</span>
                  </div>
                  <p className="mt-1 text-muted">{r.dimensi} ({r.bidang} bidang) · {r.tier} · {r.mode}</p>
                  <p className="mt-1 font-mono tabular-nums font-semibold">{formatRp(r.total_estimate)}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-8 text-xs text-muted">
            Data agregat dari kalkulator pelanggan · Tidak menyimpan data pribadi · Harga simulasi.
          </p>
        </div>
      )}

      {/* TAB 3 PRODUK */}
      {tab === 'produk' && (
        <div className="mt-6 space-y-6">
          <AdminProducts password={password} />
          <div className="rounded-lg border border-line bg-white p-4">
            <p className="font-mono text-xs uppercase tracking-widest text-muted">Foto pola keramik (opsional)</p>
            <p className="mt-1 text-xs text-body">Unggah foto untuk 3 pola. Jika kosong/gagal, fallback SVG dipakai.</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {(['polos', 'garis', 'diamond'] as const).map((v) => (
                <label key={v} className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium text-dark hover:border-dark">
                  {storeUploading ? <LoaderCircle className="h-3 w-3 animate-spin" aria-hidden="true" /> : null}
                  Upload {v}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadPatternImage(f, v); if (e.target) e.target.value = ''; }} />
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4 TOKO */}
      {tab === 'toko' && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <form
            onSubmit={(e) => { e.preventDefault(); saveStore(); }}
            className="space-y-4 rounded-lg border border-line bg-white p-4"
          >
            {(['name', 'address', 'whatsapp', 'hours', 'area', 'maps_url'] as const).map((f) => (
              <div key={f}>
                <label htmlFor={`store-${f}`} className="block text-sm font-medium text-dark">
                  {f === 'name' ? 'Nama toko' : f === 'address' ? 'Alamat' : f === 'whatsapp' ? 'Nomor WhatsApp' : f === 'hours' ? 'Jam buka' : f === 'area' ? 'Area kirim' : 'Link Google Maps'}
                </label>
                <input
                  id={`store-${f}`}
                  value={storeForm[f]}
                  onChange={(e) => setStoreForm((prev) => ({ ...prev, [f]: e.target.value }))}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm text-dark"
                  aria-invalid={storeForm[f].trim() === ''}
                />
              </div>
            ))}
            <button
              type="submit"
              disabled={storeSaving}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-dark hover:bg-orange-400 disabled:opacity-60"
            >
              {storeSaving && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Simpan Info Toko
            </button>
          </form>

          <div className="rounded-lg border border-line bg-white p-4">
            <p className="font-mono text-xs uppercase tracking-widest text-muted">Preview Kartu Toko</p>
            <h3 className="mt-2 text-lg font-bold">{storeForm.name || 'Toko Harun Jaya'}</h3>
            <p className="mt-1 text-sm text-body">{storeForm.address}</p>
            <p className="mt-1 text-sm text-body">WA: {storeForm.whatsapp}</p>
            <p className="mt-1 text-sm text-body">Jam: {storeForm.hours}</p>
            <p className="mt-1 text-sm text-body">Area: {storeForm.area}</p>
            <a href={storeForm.maps_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-primary underline">
              Buka Google Maps
            </a>
            <div className="mt-4 space-y-3">
              <div>
                <p className="text-xs font-medium text-dark">Foto sampul toko</p>
                {storeForm.cover_url ? (
                  <img src={storeForm.cover_url} alt="Cover toko" className="mt-1 h-24 w-full rounded-lg border border-line object-cover" />
                ) : null}
                <div className="mt-2 flex flex-wrap gap-2">
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium text-dark hover:border-dark">
                    {storeUploading ? <LoaderCircle className="h-3 w-3 animate-spin" aria-hidden="true" /> : null}
                    {storeForm.cover_url ? 'Ganti Cover' : 'Upload Cover'}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadStoreImage(f, 'store'); if (e.target) e.target.value = ''; }} />
                  </label>
                  {storeForm.cover_url && (
                    <button
                      type="button"
                      onClick={deleteStoreCover}
                      disabled={storeUploading}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium text-dark hover:border-dark disabled:opacity-60"
                    >
                      Hapus Cover
                    </button>
                  )}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-dark">Galeri toko (maks 3)</p>
                <div className="mt-1 grid grid-cols-3 gap-2">
                  {(storeForm.gallery_urls ?? []).map((u, i) => (
                    <div key={i} className="relative">
                      <img src={u} alt={`Galeri ${i + 1}`} className="h-16 w-full rounded-lg border border-line object-cover" />
                      <button
                        type="button"
                        onClick={() => deleteStoreGallery(u)}
                        disabled={storeUploading}
                        className="absolute right-1 top-1 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-dark shadow-sm hover:bg-white disabled:opacity-60"
                        aria-label={`Hapus galeri ${i + 1}`}
                      >
                        Hapus
                      </button>
                    </div>
                  ))}
                </div>
                {(storeForm.gallery_urls ?? []).length < 3 && (
                  <label className="mt-2 inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium text-dark hover:border-dark">
                    {storeUploading ? <LoaderCircle className="h-3 w-3 animate-spin" aria-hidden="true" /> : null}
                    Upload Galeri
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadStoreImage(f, 'store-gallery'); if (e.target) e.target.value = ''; }} />
                  </label>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal detail log */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setDetail(null)}>
          <div className="w-full max-w-md rounded-lg border border-line bg-white p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{JOB_LABEL[detail.job_type] ?? detail.job_type}</h3>
              <button type="button" onClick={() => setDetail(null)} className="min-h-[44px] min-w-[44px] rounded-lg border border-line px-2 text-sm" aria-label="Tutup">Tutup</button>
            </div>
            <div className="mt-3 space-y-1 text-sm">
              <p><span className="text-muted">Mode:</span> {detail.mode}</p>
              <p><span className="text-muted">Tier:</span> {detail.tier}</p>
              <p><span className="text-muted">Dimensi:</span> {detail.dimensi} ({detail.bidang} bidang)</p>
              <p><span className="text-muted">Luas:</span> {detail.luas.toFixed(1)} m²</p>
              <p><span className="text-muted">Total:</span> <span className="font-mono tabular-nums">{formatRp(detail.total_estimate)}</span></p>
              <p><span className="text-muted">Waktu:</span> {new Date(detail.created_at).toLocaleString('id-ID')}</p>
              {detail.cutout && (
                <p><span className="text-muted">Cutout:</span> pintu {detail.cutout.pintu}, jendela {detail.cutout.jendela}</p>
              )}
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => salinRincian(detail)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-dark hover:border-dark"
              >
                Salin Rincian
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
