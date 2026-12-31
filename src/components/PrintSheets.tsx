import Nota from '@/components/Nota';
import { useStore } from '@/services/store';
import { formulas } from '@/formulas/registry';
import { formatDimensi, formatQty, formatRp, nomorSeri } from '@/utils/format';
import type { CalculationResult } from '@/types';

export type PrintMode = 'nota' | 'tukang' | 'checklist';

type Props = {
  result: CalculationResult;
  mode: PrintMode;
  url: string;
};

const checklist = [
  { no: '1', teks: 'Ukur ulang panjang, lebar, dan tinggi ruangan di tempat.' },
  { no: '2', teks: 'Cek pintu dan jendela: jumlah dan ukurannya memengaruhi luas dinding.' },
  { no: '3', teks: 'Bawa nota ini (cetak atau di HP) ke toko.' },
  { no: '4', teks: 'Tanya stok, harga terbaru, dan ongkos kirim ke alamat.' },
  { no: '5', teks: 'Tanyakan pilihan merek setara bila stok habis.' },
];

function qrSrc(text: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(text)}`;
}

/**
 * Berkas cetak tersembunyi di layar. Terlihat hanya saat print, dan hanya
 * lembar sesuai mode cetak yang dipilih: nota rangkap dua, work order, checklist.
 */
export default function PrintSheets({ result, mode, url }: Props) {
  const store = useStore();
  const m = (nama: PrintMode) => (mode === nama ? ' print-sheet-aktif' : '');

  return (
    <div className="print-bundle" aria-hidden="true">
      {/* Mode 1: Nota rangkap dua */}
      <div className={`print-sheet${m('nota')}`}>
        <p className="print-sheet-label">LEMBAR PELANGGAN (ASLI) — halaman 1/2</p>
        <Nota result={result} />
      </div>
      <div className={`print-sheet print-sheet-baru${m('nota')}`}>
        <p className="print-sheet-label">LEMBAR TOKO (SALINAN) — halaman 2/2</p>
        <Nota result={result} />
        <div className="print-nota-ekstra">
          <img src={qrSrc(url)} alt="QR hasil hitungan" width={110} height={110} />
          <p>
            Scan untuk membuka hasil di HP. Simulasi harga, mohon konfirmasi ke {store.name}.
          </p>
        </div>
      </div>

      {/* Mode 2: Work order tukang */}
      <div className={`print-sheet${m('tukang')}`}>
        <header className="print-kop">
          <div>
            <p className="print-kop-judul">{store.name}</p>
            <p>{store.address}</p>
          </div>
          <div className="print-kop-kanan">
            <p>WORK ORDER TUKANG</p>
            <p>No. {nomorSeri(result)} · Rev A</p>
          </div>
        </header>

        <h2>{`Work Order — ${result.job_label}`}</h2>
        <p className="print-mono">{formatDimensi(result)}</p>
        <p className="print-mono">
          Paket: {result.tier} · Waste: {formatQty(result.waste * 100)}% · Luas acuan:{' '}
          {formatQty(result.area)} m²
        </p>

        <table className="print-tabel">
          <thead>
            <tr>
              <th>Material</th>
              <th>Rumus</th>
              <th>Jumlah</th>
              <th>Asumsi</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {result.materials.map((mat) => {
              const f = formulas.find(
                (x) => x.job_type === result.job_type && x.material_id === mat.material_id
              );
              return (
                <tr key={mat.material_id}>
                  <td>{mat.name}</td>
                  <td className="print-mono">{f?.expression ?? '—'}</td>
                  <td className="print-mono">
                    {formatQty(mat.quantity)} {mat.unit}
                  </td>
                  <td>{mat.assumptions.join('; ')}</td>
                  <td className="print-mono">{mat.validation_status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <p className="print-mono">
          Total estimasi: {formatRp(result.total)} (harga simulasi, bukan harga final)
        </p>

        <div className="print-ttd">
          <div>
            <p>Sudah dicek tukang:</p>
            <p className="print-kotak">[  ] Ya, sesuai</p>
            <p className="print-kotak">[  ] Ada koreksi: ........................</p>
            <p className="print-garis">Nama &amp; tanda tangan</p>
          </div>
          <div>
            <p>Catatan lapangan:</p>
            <p className="print-garis">....................................</p>
            <p className="print-garis">....................................</p>
          </div>
        </div>
      </div>

      {/* Mode 3: Checklist sebelum ke toko */}
      <div className={`print-sheet${m('checklist')}`}>
        <header className="print-kop">
          <div>
            <p className="print-kop-judul">{store.name}</p>
            <p>{store.address}</p>
          </div>
          <div className="print-kop-kanan">
            <p>CHECKLIST SEBELUM KE TOKO</p>
            <p>No. {nomorSeri(result)}</p>
          </div>
        </header>

        <h2>Checklist sebelum ke toko</h2>
        <p className="print-mono">
          {result.job_label} · {formatDimensi(result)}
        </p>

        <ul className="print-checklist">
          {checklist.map((c) => (
            <li key={c.no}>
              <span className="print-kotak">[  ]</span> {c.no}. {c.teks}
            </li>
          ))}
        </ul>

        <table className="print-tabel">
          <thead>
            <tr>
              <th>Material</th>
              <th>Jumlah</th>
              <th>Estimasi</th>
            </tr>
          </thead>
          <tbody>
            {result.materials.map((mat) => (
              <tr key={mat.material_id}>
                <td>{mat.name}</td>
                <td className="print-mono">
                  {formatQty(mat.quantity)} {mat.unit}
                </td>
                <td className="print-mono">{formatRp(mat.subtotal)}</td>
              </tr>
            ))}
            <tr>
              <td colSpan={2}>
                <strong>Total estimasi</strong>
              </td>
              <td className="print-mono">
                <strong>{formatRp(result.total)}</strong>
              </td>
            </tr>
          </tbody>
        </table>

        <p className="print-mono">
          Nomor WhatsApp toko: {store.whatsapp} (placeholder) · Harga simulasi.
        </p>
      </div>
    </div>
  );
}
