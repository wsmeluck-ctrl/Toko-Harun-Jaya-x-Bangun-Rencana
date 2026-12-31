import { formulas as dataFormulas } from '@/formulas/registry';
import type { Formula } from '@/formulas/registry';

/** Ambil daftar rumus. Saat ini registry lokal. */
// TODO: swap to Supabase
export async function fetchFormulas(): Promise<Formula[]> {
  return dataFormulas;
}
