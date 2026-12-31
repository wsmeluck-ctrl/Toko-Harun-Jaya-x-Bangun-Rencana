/**
 * Helper fetch aman untuk endpoint admin.
 * - Timeout dengan AbortController (default 8 detik).
 * - Cek res.ok dan content-type JSON sebelum res.json().
 * - Mengembalikan hasil terstruktur, tidak melempar error mentah.
 */

export type AdminFetchResult<T = unknown> = {
  ok: boolean;
  status: number;
  data: T | null;
  error: string;
  code: string;
  isJson: boolean;
  aborted: boolean;
};

const DEFAULT_TIMEOUT = 8000;

export async function adminFetch<T = unknown>(
  url: string,
  init: RequestInit = {},
  timeoutMs: number = DEFAULT_TIMEOUT,
): Promise<AdminFetchResult<T>> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  };

  let res: Response;
  try {
    res = await fetch(url, { ...init, headers, signal: controller.signal });
  } catch (e) {
    window.clearTimeout(timer);
    const aborted = (e as { name?: string })?.name === 'AbortError';
    return {
      ok: false,
      status: 0,
      data: null,
      error: aborted ? 'timeout' : 'network_error',
      code: aborted ? 'TIMEOUT' : 'NETWORK_ERROR',
      isJson: false,
      aborted,
    };
  }
  window.clearTimeout(timer);

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  let parsed: unknown = null;
  if (isJson) {
    try {
      parsed = await res.json();
    } catch {
      parsed = null;
    }
  } else {
    // buang body non-JSON agar tidak menumpuk
    try {
      await res.text();
    } catch {
      // abaikan
    }
  }

  const body = (parsed && typeof parsed === 'object' ? parsed : {}) as Record<string, unknown>;
  const code = typeof body.code === 'string' ? body.code : typeof body.error === 'string' ? body.error : '';
  const error = typeof body.error === 'string' ? body.error : '';

  if (!isJson) {
    return {
      ok: false,
      status: res.status,
      data: null,
      error: res.status === 404 ? 'endpoint_not_found' : 'non_json_response',
      code: res.status === 404 ? 'API_404_NOT_FOUND' : 'API_NON_JSON',
      isJson: false,
      aborted: false,
    };
  }

  // normalisasi: dukung { ok, data } dan bentuk langsung
  const data = (body.data !== undefined ? body.data : parsed) as T;

  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      data: null,
      error: error || 'request_failed',
      code: code || `HTTP_${res.status}`,
      isJson: true,
      aborted: false,
    };
  }

  return {
    ok: true,
    status: res.status,
    data,
    error: '',
    code: code || 'OK',
    isJson: true,
    aborted: false,
  };
}

export function mapAdminError(r: AdminFetchResult<unknown>): { message: string; code: string } {
  if (r.aborted || r.code === 'TIMEOUT') return { message: 'Permintaan terlalu lama (timeout).', code: 'TIMEOUT' };
  if (r.code === 'API_404_NOT_FOUND' || r.status === 404) {
    return { message: 'Endpoint admin (serverless API) tidak ditemukan di hosting ini. Pastikan deploy di Vercel dengan folder api/ aktif, atau gunakan Mode Demo.', code: 'API_404_NOT_FOUND' };
  }
  if (!r.isJson) {
    return { message: 'Endpoint serverless /api/* tidak tersedia di hosting ini. Deploy ke Vercel atau aktifkan serverless functions.', code: 'API_NON_JSON' };
  }
  if (r.status === 401 || r.error === 'unauthorized') {
    return { message: 'Password admin salah.', code: 'UNAUTHORIZED' };
  }
  if (r.error === 'admin_not_configured') {
    return { message: 'ADMIN_PASSWORD belum diset di Environment Variables server.', code: 'admin_not_configured' };
  }
  if (r.error === 'supabase_env_missing' || r.error === 'backend_not_configured') {
    return { message: 'Environment Supabase belum lengkap di server.', code: r.error };
  }
  if (r.status === 503 || r.error === 'backend_unavailable' || r.code === 'NETWORK_ERROR') {
    return { message: 'Supabase tidak dapat dijangkau. Coba lagi atau gunakan Mode Demo.', code: 'backend_unavailable' };
  }
  if (r.error === 'rate_limited') {
    return { message: 'Terlalu banyak percobaan, coba lagi sebentar.', code: 'rate_limited' };
  }
  return { message: 'Gagal memuat data. Coba lagi.', code: r.code || 'UNKNOWN' };
}