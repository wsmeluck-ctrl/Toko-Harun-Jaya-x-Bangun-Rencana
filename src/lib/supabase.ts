import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

let cached: SupabaseClient | null | undefined;

function build(): SupabaseClient | null {
  if (url && anonKey) {
    try {
      return createClient(url, anonKey);
    } catch {
      return null;
    }
  }
  return null;
}

/** Client anon. Null bila env belum diisi (fallback dummy di service layer). Dibuat lazy. */
export function getSupabaseClient(): SupabaseClient | null {
  if (cached === undefined) cached = build();
  return cached ?? null;
}

export const supabase: SupabaseClient | null = getSupabaseClient();

export function isSupabaseConfigured(): boolean {
  return Boolean(url && anonKey && supabase);
}

export function missingClientEnv(): string[] {
  const missing: string[] = [];
  if (!url) missing.push('VITE_SUPABASE_URL');
  if (!anonKey) missing.push('VITE_SUPABASE_ANON_KEY');
  return missing;
}