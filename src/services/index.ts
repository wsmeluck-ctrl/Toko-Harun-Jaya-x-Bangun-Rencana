/**
 * Titik masuk service layer. Komponen memanggil fungsi di sini supaya
 * sumber data (lokal → Supabase) bisa ditukar tanpa mengubah UI.
 */
export { fetchProduk, fetchProdukByKategori } from '@/services/produk';
export { fetchStore, useStore, getStore } from '@/services/store';
export { fetchFormulas } from '@/services/formulas';
export { saveLog, logKalkulator, buatLog, LOG_KEY, LOG_MAX } from '@/services/log';
export { calculate, compareTiers, batasWaste, WASTE_DEFAULT, WASTE_MAKS } from '@/calculations/engine';
