import { useEffect, useRef, useState } from 'react';
import { LoaderCircle, Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Search, Package } from 'lucide-react';
import { useToast } from '@/components/ToastProvider';
import { adminFetch } from '@/utils/adminFetch';
import { fetchProduk, upsertDemoProduct, removeDemoProduct, setProductLocal } from '@/services/produk';
import { compressImage, revokePreview } from '@/utils/imageUpload';
import type { Product } from '@/types';

const WIRE_OPTIONS = ['semen', 'bata', 'keramik', 'cat', 'besi', 'pipa', 'pasir', 'lainnya'] as const;
const STOCK_OPTIONS = ['ready', 'preorder', 'check_wa'] as const;
const PRICE_STATUSES = ['simulation', 'confirmed', 'unavailable'] as const;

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

function emptyForm(): Partial<Product> & { specsText: string; relatedText: string; hemat: string; standar: string; premium: string } {
  return {
    id: '',
    name: '',
    category: '',
    unit: 'buah',
    price: 0,
    price_status: 'simulation',
    stock_status: 'ready',
    description: '',
    specsText: '',
    fungsi: '',
    wireframe_kind: 'lainnya',
    relatedText: '',
    image_url: '',
    hemat: '',
    standar: '',
    premium: '',
    is_active: true,
  };
}

export default function AdminProducts({ password }: { password: string }) {
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('semua');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    setLoading(true);
    try {
      const list = await fetchProduk({ includeInactive: true });
      setProducts(list);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const categories = Array.from(new Set(products.map((p) => p.category))).sort();

  const filtered = products.filter((p) => {
    if (catFilter !== 'semua' && p.category !== catFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      if (!p.name.toLowerCase().includes(q) && !p.id.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm());
    setShowForm(true);
  }

  function openEdit(p: Product) {
    setEditingId(p.id);
    setForm({
      id: p.id,
      name: p.name,
      category: p.category,
      unit: p.unit,
      price: p.price,
      price_status: p.price_status,
      stock_status: p.stock_status ?? 'ready',
      description: p.description ?? '',
      specsText: (p.specs ?? []).join(', '),
      fungsi: p.fungsi ?? '',
      wireframe_kind: p.wireframe_kind ?? 'lainnya',
      relatedText: (p.related_ids ?? []).join(', '),
      image_url: p.image_url ?? '',
      hemat: p.tier_prices?.hemat != null ? String(p.tier_prices.hemat) : '',
      standar: p.tier_prices?.standar != null ? String(p.tier_prices.standar) : '',
      premium: p.tier_prices?.premium != null ? String(p.tier_prices.premium) : '',
      is_active: p.is_active !== false,
    });
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
  }

  async function handleSave() {
    if (saving) return;
    const name = (form.name ?? '').trim();
    const category = (form.category ?? '').trim();
    const unit = (form.unit ?? '').trim();
    const price = Number(form.price);
    if (!name || !category || !unit || !Number.isFinite(price) || price < 0) {
      toast('Lengkapi nama, kategori, satuan, dan harga.');
      return;
    }
    setSaving(true);
    const specs = (form.specsText ?? '').split(',').map((s) => s.trim()).filter(Boolean);
    const related_ids = (form.relatedText ?? '').split(',').map((s) => s.trim()).filter(Boolean);
    const tier_prices: { hemat?: number; standar?: number; premium?: number } = {};
    if (form.hemat) tier_prices.hemat = Number(form.hemat);
    if (form.standar) tier_prices.standar = Number(form.standar);
    if (form.premium) tier_prices.premium = Number(form.premium);

    const payload = {
      password,
      action: 'upsert',
      id: editingId ?? form.id ?? '',
      name,
      category,
      unit,
      price,
      price_status: form.price_status,
      stock_status: form.stock_status,
      description: form.description ?? '',
      specs,
      fungsi: form.fungsi ?? '',
      wireframe_kind: form.wireframe_kind,
      related_ids,
      image_url: form.image_url || null,
      tier_prices: Object.keys(tier_prices).length > 0 ? tier_prices : null,
      is_active: form.is_active !== false,
    };

    try {
      const r = await adminFetch<{ id?: string }>('/api/admin-products', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (r.ok) {
        const newId = (r.data as { id?: string })?.id || payload.id;
        if (!newId) await load();
        else {
          // optimistic: reload
          await load();
        }
        toast(editingId ? 'Produk diperbarui.' : 'Produk ditambahkan.');
        closeForm();
        return;
      }
      throw new Error(r.error || 'gagal');
    } catch {
      // demo fallback
      const prod: Product = {
        id: editingId || form.id || `P-${Date.now()}`,
        name,
        category,
        unit,
        price,
        price_status: form.price_status as Product['price_status'],
        stock_status: form.stock_status as Product['stock_status'],
        description: form.description ?? '',
        specs,
        fungsi: form.fungsi ?? '',
        wireframe_kind: form.wireframe_kind as Product['wireframe_kind'],
        related_ids,
        image_url: form.image_url || undefined,
        tier_prices: Object.keys(tier_prices).length > 0 ? tier_prices : undefined,
        is_active: form.is_active !== false,
        updated_at: new Date().toISOString(),
      };
      upsertDemoProduct(prod);
      setProductLocal(prod.id, price, form.price_status as Product['price_status']);
      await load();
      toast(editingId ? 'Produk diperbarui (demo lokal).' : 'Produk ditambahkan (demo lokal).');
      closeForm();
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(p: Product) {
    if (!confirm(`${p.is_active === false ? 'Aktifkan' : 'Nonaktifkan'} produk ${p.name}?`)) return;
    try {
      const r = await adminFetch('/api/admin-products', {
        method: 'POST',
        body: JSON.stringify({ password, action: p.is_active === false ? 'activate' : 'deactivate', id: p.id }),
      });
      if (!r.ok) throw new Error('fail');
      await load();
      toast(p.is_active === false ? 'Produk diaktifkan.' : 'Produk dinonaktifkan.');
    } catch {
      // demo fallback
      upsertDemoProduct({ ...p, is_active: p.is_active === false });
      await load();
      toast('Status produk diperbarui (demo lokal).');
    }
  }

  async function handleDelete(p: Product) {
    if (!confirm(`Hapus permanen produk ${p.name} (${p.id})?`)) return;
    try {
      const r = await adminFetch('/api/admin-products', {
        method: 'POST',
        body: JSON.stringify({ password, action: 'delete', id: p.id }),
      });
      if (!r.ok) throw new Error('fail');
      await load();
      toast('Produk dihapus.');
    } catch {
      removeDemoProduct(p.id);
      await load();
      toast('Produk dihapus (demo lokal).');
    }
  }

  async function handleUploadPhoto(file: File) {
    setUploading(true);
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
        body: JSON.stringify({ password, scope: 'product', id: editingId || form.id || 'temp', dataUrl, mime: compressed.blob.type }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error ?? 'upload_failed');
      setForm((prev) => ({ ...prev, image_url: json.url }));
      toast('Foto tersimpan.');
    } catch {
      if (dataUrl) {
        const key = 'bangunrencana_demo_images';
        try {
          const cur = JSON.parse(localStorage.getItem(key) || '{}');
          cur[editingId || form.id || 'temp'] = dataUrl;
          localStorage.setItem(key, JSON.stringify(cur));
        } catch {
          // abaikan
        }
        setForm((prev) => ({ ...prev, image_url: dataUrl }));
        toast('Foto tersimpan lokal (demo).');
      } else {
        toast('Gagal mengunggah foto.');
      }
    } finally {
      if (compressed) revokePreview(compressed.previewUrl);
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function handleDeletePhoto() {
    const url = form.image_url;
    if (!url) return;
    if (!confirm('Hapus foto produk?')) return;
    setUploading(true);
    try {
      await fetch('/api/admin-delete-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, scope: 'product', id: editingId || form.id, path: storagePathFromUrl(url) }),
      });
      setForm((prev) => ({ ...prev, image_url: '' }));
      toast('Foto dihapus.');
    } catch {
      try {
        const key = 'bangunrencana_demo_images';
        const cur = JSON.parse(localStorage.getItem(key) || '{}');
        delete cur[editingId || form.id || ''];
        localStorage.setItem(key, JSON.stringify(cur));
      } catch {
        // abaikan
      }
      setForm((prev) => ({ ...prev, image_url: '' }));
      toast('Foto dihapus (lokal).');
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg border border-line bg-white" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama/ID/kategori"
            className="min-h-[44px] w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm"
            aria-label="Cari produk"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="min-h-[44px] rounded-lg border border-line bg-white px-3 text-sm"
          aria-label="Filter kategori"
        >
          <option value="semua">Semua kategori</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-dark hover:bg-orange-400"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Produk
        </button>
      </div>

      <p className="text-xs text-muted">{filtered.length} dari {products.length} produk</p>

      {/* List */}
      <div className="space-y-3">
        {filtered.map((p) => (
          <div key={p.id} className={`flex flex-wrap items-center gap-3 rounded-lg border bg-white p-3 ${p.is_active === false ? 'opacity-60' : 'border-line'}`}>
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-line bg-background">
              {p.image_url && !p.image_url.startsWith('data:') ? (
                <img src={p.image_url} alt={`Foto ${p.name}`} className="h-full w-full object-cover" loading="lazy" decoding="async" />
              ) : p.image_url ? (
                <img src={p.image_url} alt={`Foto ${p.name}`} className="h-full w-full object-cover" loading="lazy" decoding="async" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[10px] text-muted">SVG</div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-dark">{p.name}</p>
              <p className="text-xs text-muted">{p.id} · {p.category} · {p.unit} · {p.stock_status ?? '-'}</p>
            </div>
            <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${p.price_status === 'confirmed' ? 'bg-green-50 text-green-700 border-green-200' : p.price_status === 'simulation' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
              {p.price_status === 'confirmed' ? 'Terkonfirmasi' : p.price_status === 'simulation' ? 'Simulasi' : 'Belum tersedia'}
            </span>
            <span className="font-mono tabular-nums text-sm font-semibold">{Number(p.price).toLocaleString('id-ID')}</span>
            {p.is_active === false && (
              <span className="rounded-full border border-gray-300 bg-gray-100 px-2 py-0.5 text-xs text-gray-600">Nonaktif</span>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => openEdit(p)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-line bg-white px-2 py-1.5 text-sm font-medium text-dark hover:border-dark"
                aria-label={`Edit ${p.name}`}
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDeactivate(p)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-line bg-white px-2 py-1.5 text-sm font-medium text-dark hover:border-dark"
                aria-label={p.is_active === false ? `Aktifkan ${p.name}` : `Nonaktifkan ${p.name}`}
              >
                {p.is_active === false ? <ToggleRight className="h-3.5 w-3.5" aria-hidden="true" /> : <ToggleLeft className="h-3.5 w-3.5" aria-hidden="true" />}
                {p.is_active === false ? 'Aktifkan' : 'Nonaktifkan'}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(p)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-line bg-white px-2 py-1.5 text-sm font-medium text-red-600 hover:border-red-300"
                aria-label={`Hapus ${p.name}`}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Hapus
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="rounded-lg border border-dashed border-line bg-white p-6 text-center text-sm text-muted">
            <Package className="mx-auto h-6 w-6" aria-hidden="true" />
            <p className="mt-2">Tidak ada produk.</p>
          </div>
        )}
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={closeForm}>
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg border border-line bg-white p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{editingId ? 'Edit Produk' : 'Tambah Produk'}</h3>
              <button type="button" onClick={closeForm} className="min-h-[44px] min-w-[44px] rounded-lg border border-line px-2 text-sm" aria-label="Tutup">Tutup</button>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-dark">Nama *</label>
                <input value={form.name ?? ''} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark">Kategori *</label>
                <input list="cat-list" value={form.category ?? ''} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm" />
                <datalist id="cat-list">
                  {categories.map((c) => <option key={c} value={c} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-sm font-medium text-dark">Satuan *</label>
                <input value={form.unit ?? ''} onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))} className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark">Harga *</label>
                <input type="number" value={form.price ?? 0} onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))} className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm tabular-nums" />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark">Status harga</label>
                <select value={form.price_status ?? 'simulation'} onChange={(e) => setForm((f) => ({ ...f, price_status: e.target.value as Product['price_status'] }))} className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm">
                  {PRICE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-dark">Status stok</label>
                <select value={form.stock_status ?? 'ready'} onChange={(e) => setForm((f) => ({ ...f, stock_status: e.target.value as Product['stock_status'] }))} className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm">
                  {STOCK_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-dark">Wireframe kind</label>
                <select value={form.wireframe_kind ?? 'lainnya'} onChange={(e) => setForm((f) => ({ ...f, wireframe_kind: e.target.value as Product['wireframe_kind'] }))} className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm">
                  {WIRE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-dark">Aktif</label>
                <select value={form.is_active === false ? 'false' : 'true'} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.value === 'true' }))} className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm">
                  <option value="true">Aktif</option>
                  <option value="false">Nonaktif</option>
                </select>
              </div>
            </div>
            <div className="mt-3">
              <label className="block text-sm font-medium text-dark">Deskripsi</label>
              <textarea value={form.description ?? ''} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="mt-1 min-h-[60px] w-full rounded-lg border border-line bg-white px-3 py-2 text-sm" />
            </div>
            <div className="mt-3">
              <label className="block text-sm font-medium text-dark">Specs (pisah koma)</label>
              <input value={form.specsText ?? ''} onChange={(e) => setForm((f) => ({ ...f, specsText: e.target.value }))} className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm" />
            </div>
            <div className="mt-3">
              <label className="block text-sm font-medium text-dark">Fungsi</label>
              <input value={form.fungsi ?? ''} onChange={(e) => setForm((f) => ({ ...f, fungsi: e.target.value }))} className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm" />
            </div>
            <div className="mt-3">
              <label className="block text-sm font-medium text-dark">Related IDs (pisah koma)</label>
              <input value={form.relatedText ?? ''} onChange={(e) => setForm((f) => ({ ...f, relatedText: e.target.value }))} className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm" />
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-dark">Tier hemat</label>
                <input type="number" value={form.hemat ?? ''} onChange={(e) => setForm((f) => ({ ...f, hemat: e.target.value }))} className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm tabular-nums" />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark">Tier standar</label>
                <input type="number" value={form.standar ?? ''} onChange={(e) => setForm((f) => ({ ...f, standar: e.target.value }))} className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm tabular-nums" />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark">Tier premium</label>
                <input type="number" value={form.premium ?? ''} onChange={(e) => setForm((f) => ({ ...f, premium: e.target.value }))} className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-3 text-sm tabular-nums" />
              </div>
            </div>

            {/* Image */}
            <div className="mt-4 rounded-lg border border-line bg-background p-3">
              <p className="text-sm font-medium text-dark">Foto produk</p>
              {form.image_url ? (
                <img src={form.image_url} alt="Preview foto" className="mt-2 h-24 w-24 rounded-lg border border-line object-cover" loading="lazy" decoding="async" />
              ) : (
                <div className="mt-2 flex h-24 w-24 items-center justify-center rounded-lg border border-line bg-white text-xs text-muted">SVG</div>
              )}
              <div className="mt-2 flex flex-wrap gap-2">
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium text-dark hover:border-dark">
                  {uploading ? <LoaderCircle className="h-3 w-3 animate-spin" aria-hidden="true" /> : null}
                  {form.image_url ? 'Ganti Foto' : 'Upload Foto'}
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUploadPhoto(f); }} />
                </label>
                {form.image_url && (
                  <button
                    type="button"
                    onClick={handleDeletePhoto}
                    disabled={uploading}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium text-dark hover:border-dark disabled:opacity-60"
                  >
                    Hapus Foto
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-dark hover:bg-orange-400 disabled:opacity-60"
              >
                {saving && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Simpan
              </button>
              <button
                type="button"
                onClick={closeForm}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-medium text-dark hover:border-dark"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
