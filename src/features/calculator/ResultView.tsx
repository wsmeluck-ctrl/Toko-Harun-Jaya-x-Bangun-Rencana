import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCheck,
  Copy,
  Download,
  Eye,
  MessageCircle,
  Printer,
  RotateCcw,
  Truck,
} from 'lucide-react';
import { calculate } from '@/calculations/engine';
import CrossSection from '@/components/CrossSection';
import Glossary from '@/components/Glossary';
import Nota from '@/components/Nota';
import PrintSheets from '@/components/PrintSheets';
import type { PrintMode } from '@/components/PrintSheets';
import QrModal from '@/components/QrModal';
import ShopkeeperView from '@/components/ShopkeeperView';
import { useToast } from '@/components/ToastProvider';
import { useCatalogCart } from '@/contexts/CatalogCartContext';
import { produk } from '@/data/produk';
import { ZONA_DEFAULT, ZONA_KIRIM, labelOngkir, ongkirUntuk } from '@/data/ongkir';
import type { ZonaKirim } from '@/data/ongkir';
import { varianLabel } from '@/data/varian';
import ComparisonTiers from '@/features/calculator/ComparisonTiers';
import MaterialPatternPreview from '@/features/calculator/MaterialPatternPreview';
import RoomPlanSvg from '@/features/calculator/RoomPlanSvg';
import { salinTeks } from '@/utils/clipboard';
import {
  buatTautanWA,
  formatDaftarTeks,
  formatQty,
  formatPesanWA,
  OrderInfo,
  formatRp,
  nomorSeri,
} from '@/utils/format';
import { buatSvgNota, svgKePngBlob } from '@/utils/notaPng';
import type { CalculationResult, Tier, VarianBata } from '@/types';

type Props = {
  result: CalculationResult;
  mode: 'awam' | 'tukang';
  /** Budget maksimal dari Mode Budget-First (opsional). */
  budgetMax?: number | null;
  onToggleMode: () => void;
  onBack: () => void;
  onReset: () => void;
  onPickTier: (tier: Tier) => void;
  onPickWaste: (waste: number) => void;
  onPickVarian?: (varian: VarianBata) => void;
  onResize?: (ubah: { p?: number; l?: number }) => void;
  skenarioA?: CalculationResult | null;
  onSaveSkenarioA?: () => void;
};

const WARNA_CAT = ['#FFFFFF', '#F5EFE0', '#D1D5DB', '#BFDBFE', '#BBF7D0'];
const PILIHAN_CETAK: { value: PrintMode; label: string }[] = [
  { value: 'nota', label: 'Nota rangkap dua' },
  { value: 'tukang', label: 'Work order tukang' },
  { value: 'checklist', label: 'Checklist ke toko' },
];

export default function ResultView({
  result,
  mode,
  budgetMax,
  onToggleMode,
  onBack,
  onReset,
  onPickTier,
  onPickWaste,
  onPickVarian,
  onResize,
  skenarioA,
  onSaveSkenarioA,
}: Props) {
  const notify = useToast();
  const { addToCart } = useCatalogCart();
  const [orderInfo, setOrderInfo] = useState<OrderInfo>({});
  const pesan = formatPesanWA(result, orderInfo);
  const tautan = buatTautanWA(pesan);
  const [salinan, setSalinan] = useState<'idle' | 'ok' | 'gagal'>('idle');
  const [qrBuka, setQrBuka] = useState(false);
  const [catColor, setCatColor] = useState<string>(WARNA_CAT[3]);
  const [coats, setCoats] = useState(2);
  const [cetak, setCetak] = useState<PrintMode>('nota');
  const [pemilikBuka, setPemilikBuka] = useState(false);
  const [pngProses, setPngProses] = useState(false);
  const [zona, setZona] = useState<ZonaKirim>(ZONA_DEFAULT);
  const ongkir = ongkirUntuk(zona);
  const timer = useRef<number | null>(null);
  const bisaShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const pakaiWaste = result.job_type !== 'pengecatan';
  const wastePersen = Math.round(result.waste * 100);
  const isBata = result.job_type === 'pasangan_bata';
  const url = typeof window !== 'undefined' ? window.location.href : '';

  // Varian sebaliknya untuk menghitung selisih biaya swap material.
  const varianLain: CalculationResult | null = isBata
    ? calculate(
        'pasangan_bata',
        result.dimensions,
        result.tier,
        result.waste,
        result.varian === 'hebel' ? 'merah' : 'hebel'
      )
    : null;

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    []
  );

  async function salin() {
    const ok = await salinTeks(formatDaftarTeks(result));
    setSalinan(ok ? 'ok' : 'gagal');
    notify(ok ? 'Daftar belanja disalin.' : 'Gagal menyalin. Salin manual dari pratinjau.');
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSalinan('idle'), 2000);
  }

  async function salinTautan() {
    const ok = await salinTeks(window.location.href);
    notify(ok ? 'Tautan disalin.' : 'Gagal menyalin tautan.');
  }

  async function bagikan() {
    if (!bisaShare) return;
    try {
      await navigator.share({
        title: `BangunRencana — ${result.job_label}`,
        url: window.location.href,
      });
      notify('Tautan dibagikan.');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      notify('Gagal membagikan tautan.');
    }
  }

  // Simpan nota sebagai PNG. Di HP yang mendukung, pakai share sheet; bila tidak, unduh.
  async function simpanPng() {
    if (pngProses) return;
    setPngProses(true);
    try {
      const blob = await svgKePngBlob(buatSvgNota(result));
      const file = new File([blob], `nota-${nomorSeri(result)}.png`, { type: 'image/png' });
      const nav = navigator as Navigator & {
        canShare?: (data: { files: File[] }) => boolean;
      };
      const bisaShareFile =
        typeof nav.share === 'function' &&
        typeof nav.canShare === 'function' &&
        nav.canShare({ files: [file] });
      if (bisaShareFile) {
        try {
          await nav.share({ files: [file], title: `Nota ${result.job_label}` });
          notify('Nota PNG dibagikan.');
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          // Share file gagal: lanjut ke unduhan.
        }
      }
      const urlPng = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = urlPng;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(urlPng), 1000);
      notify('Nota PNG diunduh.');
    } catch {
      notify('Gagal membuat PNG. Coba cetak nota atau salin daftar.');
    } finally {
      setPngProses(false);
    }
  }

  const selisih = varianLain && pakaiWaste ? result.total - varianLain.total : 0;

  return (
    <div>
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-body hover:text-dark"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Ubah ukuran
        </button>
        {onSaveSkenarioA && (
          <button
            type="button"
            onClick={onSaveSkenarioA}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-dark hover:border-dark active:border-b-2 active:border-dark"
          >
            Simpan sebagai Skenario A
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Nota
            result={result}
            mode={mode}
            onToggleMode={onToggleMode}
            onCopyLink={salinTautan}
            onShare={bisaShare ? bagikan : undefined}
            onOpenQr={() => setQrBuka(true)}
            orderInfo={orderInfo}
            onOrderInfoChange={setOrderInfo}
          />

          <div className="no-print rounded-lg border border-line bg-white p-4">
            <p className="text-sm font-semibold text-dark">Perlengkapan pendukung yang sering dibeli</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {(result.job_type === 'keramik_lantai'
                ? ['P-08', 'P-09', 'P-01']
                : result.job_type === 'pengecatan'
                  ? ['P-06', 'P-07', 'P-160']
                  : ['P-01', 'P-03', 'P-04']
              ).map((id) => {
                const p = produk.find((x) => x.id === id);
                if (!p) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      addToCart(id, 1);
                      notify('Ditambahkan ke daftar belanja.');
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-dark hover:border-dark"
                  >
                    {p.name} — {formatRp(p.price)}
                  </button>
                );
              })}
            </div>
          </div>

          {budgetMax != null && (
            <div
              role="status"
              className={`no-print rounded-lg border p-3 text-sm ${
                result.total <= budgetMax
                  ? 'border-line bg-white'
                  : 'border-error/40 bg-red-50 text-error'
              }`}
            >
              <p className="font-mono text-xs uppercase tracking-wide">
                Mode budget · maksimal {formatRp(budgetMax)}
              </p>
              {result.total <= budgetMax ? (
                <p className="mt-1 font-medium text-dark">
                  Terpakai {formatRp(result.total)} · Sisa budget{' '}
                  <span className="font-mono tabular-nums">
                    {formatRp(budgetMax - result.total)}
                  </span>
                </p>
              ) : (
                <p className="mt-1 font-medium">
                  Melebihi budget sebesar{' '}
                  <span className="font-mono tabular-nums">
                    {formatRp(result.total - budgetMax)}
                  </span>
                  . Pilih paket lebih hemat atau kembali ke Mode Budget.
                </p>
              )}
            </div>
          )}

          {pakaiWaste && (
            <div className="no-print rounded-lg border border-line bg-white p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-dark">
                  Cadangan <Glossary istilah="waste">waste</Glossary> (potongan / pecah)
                </span>
                <output htmlFor="waste-slider" className="font-mono text-sm tabular-nums text-dark">
                  {wastePersen}%
                </output>
              </div>
              <input
                id="waste-slider"
                aria-label="Cadangan waste (potongan atau pecah) dalam persen"
                type="range"
                min={0}
                max={10}
                step={1}
                value={wastePersen}
                onChange={(e) => onPickWaste(Number(e.target.value) / 100)}
                aria-describedby="waste-help"
                className="mt-3 h-11 w-full cursor-pointer accent-primary"
              />
              {/* Visual sisa potongan: 20 kotak, yang terisi = porsi waste */}
              <div className="mt-2 flex flex-wrap items-center gap-2" aria-hidden="true">
                <span className="flex gap-0.5">
                  {Array.from({ length: 20 }, (_, i) => (
                    <span
                      key={i}
                      className={`h-3 w-3 rounded-[2px] border ${
                        i < Math.round(wastePersen / 5)
                          ? 'border-primary bg-primary'
                          : 'border-line bg-background'
                      }`}
                    />
                  ))}
                </span>
                <span className="font-mono text-[11px] text-muted">
                  {Math.round(wastePersen / 5)} dari 20 bagian
                </span>
              </div>
              <p id="waste-help" className="mt-1 text-xs text-muted">
                Hanya berlaku untuk keramik dan bata. Default 5%. Semen, pasir, nat, dan cat
                tidak berubah.
              </p>
            </div>
          )}

          {isBata && onPickVarian && varianLain && (
            <div className="no-print rounded-lg border border-line bg-white p-4">
              <p className="text-sm font-semibold text-dark">Ganti jenis bata</p>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Pilih jenis bata">
                {(['merah', 'hebel'] as const).map((v) => {
                  const aktif = (result.varian ?? 'merah') === v;
                  return (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={aktif}
                      onClick={() => !aktif && onPickVarian(v)}
                      className={`inline-flex min-h-[44px] items-center rounded-lg border px-3 py-2 text-sm font-semibold active:border-b-2 ${
                        aktif
                          ? 'border-dark bg-dark text-white'
                          : 'border-line bg-white text-dark hover:border-dark'
                      }`}
                    >
                      {varianLabel[v]}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-body" role="status">
                {`Bila pakai ${varianLabel[result.varian === 'hebel' ? 'merah' : 'hebel']}: total ${formatRp(
                  varianLain.total
                )}. Selisih ${selisih >= 0 ? '+' : '−'}${formatRp(Math.abs(selisih))} — ${
                  selisih >= 0
                    ? `${varianLabel[result.varian ?? 'merah']} saat ini lebih mahal`
                    : `${varianLabel[result.varian ?? 'merah']} saat ini lebih murah`
                }.`}
              </p>
              <p className="mt-1 font-mono text-[11px] text-muted">
                Hebel 8,3 buah/m² · semen &amp; pasir dihitung sama (draft)
              </p>
            </div>
          )}

          {isBata && (
            <div className="no-print rounded-lg border border-dashed border-line bg-background p-3 font-mono text-[11px] text-body">
              Mini edukasi: 1 m² = 70 bata merah = 0,1 <Glossary istilah="sak">sak</Glossary> semen
              (adukan <Glossary istilah="campuran">1:4</Glossary>) · 1 m² = 8,3 hebel
            </div>
          )}

          {result.job_type === 'pengecatan' && (
            <div className="no-print flex flex-wrap items-center gap-2 rounded-lg border border-line bg-white p-3">
              <span className="text-xs font-semibold text-dark">Lapis cat (elevasi):</span>
              <div className="inline-flex rounded-lg border border-line bg-background p-0.5" role="group" aria-label="Jumlah lapis cat">
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={coats === n}
                    onClick={() => setCoats(n)}
                    className={`inline-flex min-h-[44px] items-center rounded-lg px-3 text-xs font-semibold ${
                      coats === n ? 'bg-dark text-white' : 'text-body hover:text-dark'
                    }`}
                  >
                    {n} lapis
                  </button>
                ))}
              </div>
              <span className="text-xs text-muted">
                Ilustrasi warna, bukan hasil akhir.
              </span>
            </div>
          )}

          <RoomPlanSvg
            result={result}
            onResize={onResize}
            catColor={catColor}
            coats={coats}
          />

          <CrossSection jobType={result.job_type} />

          <ComparisonTiers
            jobType={result.job_type}
            dims={result.dimensions}
            activeTier={result.tier}
            waste={result.waste}
            varian={result.varian ?? 'merah'}
            onPickTier={onPickTier}
          />

          <MaterialPatternPreview
            result={result}
            catColor={catColor}
            onPickCat={setCatColor}
          />

          {skenarioA && (
            <section
              className="no-print rounded-lg border border-line bg-white p-4"
              aria-labelledby="judul-skenario"
            >
              <p className="font-mono text-xs uppercase tracking-wide text-muted">
                Perbandingan skenario
              </p>
              <h3 id="judul-skenario" className="mt-1 text-sm font-semibold text-dark">
                Skenario A vs B
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {[
                  { label: 'A (tersimpan)', r: skenarioA },
                  { label: 'B (sekarang)', r: result },
                ].map(({ label, r }) => (
                  <div key={label} className="rounded-lg border border-line bg-background p-3">
                    <p className="font-mono text-[11px] uppercase tracking-wide text-muted">{label}</p>
                    <p className="mt-1 text-sm font-semibold text-dark">{r.job_label}</p>
                    <p className="font-mono text-[11px] text-muted">
                      {formatQty(r.dimensions.p)} × {formatQty(r.dimensions.l)} m ·{' '}
                      {r.varian ? varianLabel[r.varian] : `paket ${r.tier}`}
                    </p>
                    <p className="mt-2 font-mono text-base font-bold tabular-nums text-dark">
                      {formatRp(r.total)}
                    </p>
                    <p className="mt-1 text-[11px] text-muted">
                      Acuan {formatQty(r.area)} m² · waste {formatQty(r.waste * 100)}%
                    </p>
                  </div>
                ))}
              </div>
              {(() => {
                const beda = result.total - skenarioA.total;
                const arah =
                  beda === 0
                    ? 'Total sama.'
                    : beda < 0
                      ? `Skenario B lebih murah ${formatRp(Math.abs(beda))}.`
                      : `Skenario B lebih mahal ${formatRp(beda)}.`;
                return (
                  <p className="mt-3 text-sm text-body" role="status">
                    {arah}
                    {result.area !== skenarioA.area &&
                      ` Luas acuan: A ${formatQty(skenarioA.area)} m², B ${formatQty(result.area)} m².`}
                  </p>
                );
              })()}
            </section>
          )}
        </div>

        <div className="no-print space-y-4 lg:col-span-2">
          <div>
            <p className="font-mono text-xs uppercase tracking-wide text-muted">
              Pratinjau pesan WhatsApp
            </p>
            <div className="mt-2 rounded-lg border border-line bg-[#ECE5DD] p-3">
              <div className="relative ml-auto max-w-[95%] rounded-lg bg-[#DCF8C6] px-3 py-2 text-sm text-dark shadow-sm">
                <span
                  aria-hidden="true"
                  className="absolute -right-1.5 top-0 h-3.5 w-3.5 bg-[#DCF8C6]"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}
                />
                <p className="whitespace-pre-line break-words">{pesan}</p>
                <span className="mt-1 flex items-center justify-end gap-1 font-mono text-[10px] text-muted">
                  draf
                  <CheckCheck className="h-3 w-3" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <a
              href={tautan}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => notify('Membuka WhatsApp dengan pesan terisi.')}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#1da851] bg-wa px-4 py-3 font-semibold text-dark hover:brightness-95 active:border-b-2 active:border-[#1da851]"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              Kirim ke WhatsApp
            </a>

            <button
              type="button"
              onClick={salin}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-3 font-semibold text-dark hover:border-dark active:border-b-2 active:border-dark"
            >
              {salinan === 'ok' ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              {salinan === 'ok'
                ? 'Tersalin'
                : salinan === 'gagal'
                  ? 'Gagal menyalin'
                  : 'Salin Daftar'}
            </button>
            <span role="status" className="sr-only">
              {salinan === 'ok'
                ? 'Daftar belanja disalin ke clipboard.'
                : salinan === 'gagal'
                  ? 'Gagal menyalin. Salin manual dari pratinjau.'
                  : ''}
            </span>

            <button
              type="button"
              onClick={simpanPng}
              disabled={pngProses}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-3 font-semibold text-dark hover:border-dark active:border-b-2 active:border-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {pngProses ? 'Menyiapkan PNG...' : 'Simpan Nota PNG'}
            </button>

            <button
              type="button"
              onClick={() => setPemilikBuka(true)}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-3 font-semibold text-dark hover:border-dark active:border-b-2 active:border-dark"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              Tampilkan ke Pemilik Toko
            </button>

            <div className="rounded-lg border border-line bg-white p-3">
              <label htmlFor="zona-kirim" className="flex items-center gap-1.5 text-xs font-medium text-muted">
                <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                Zona kirim (opsional)
              </label>
              <select
                id="zona-kirim"
                value={zona}
                onChange={(e) => setZona(e.target.value as ZonaKirim)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-2 py-2 text-sm text-dark"
              >
                {ZONA_KIRIM.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.label} — {formatRp(z.estimasi)}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-body" role="status">
                {labelOngkir(zona)}
              </p>
              <p className="mt-1 font-mono text-[11px] text-muted">
                Total + ongkir: {formatRp(result.total + ongkir)}
              </p>
            </div>

            <div className="rounded-lg border border-line bg-white p-3">
              <label htmlFor="mode-cetak" className="block text-xs font-medium text-muted">
                Mode cetak
              </label>
              <select
                id="mode-cetak"
                value={cetak}
                onChange={(e) => setCetak(e.target.value as PrintMode)}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-line bg-white px-2 py-2 text-sm text-dark"
              >
                {PILIHAN_CETAK.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => window.print()}
                className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-3 font-semibold text-dark hover:border-dark active:border-b-2 active:border-dark"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                Cetak
              </button>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-1 py-1 text-sm font-medium text-body underline underline-offset-4 hover:text-dark"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Hitung Ulang
              </button>
            </div>
          </div>
        </div>
      </div>

      <p className="no-print mt-4 text-xs text-muted">
        Tombol WhatsApp membuka chat dengan pesan yang sudah terisi. Anda tetap bisa mengubah
        pesan sebelum mengirim.
      </p>

      <QrModal open={qrBuka} url={url} onClose={() => setQrBuka(false)} />
      {pemilikBuka && (
        <ShopkeeperView
          result={result}
          budgetMax={budgetMax}
          onClose={() => setPemilikBuka(false)}
        />
      )}
      <PrintSheets result={result} mode={cetak} url={url} />
    </div>
  );
}
