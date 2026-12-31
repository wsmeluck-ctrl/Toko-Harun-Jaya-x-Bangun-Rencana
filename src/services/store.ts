import { useSyncExternalStore } from 'react';
import { store as dataStore } from '@/data/store';
import { supabase } from '@/lib/supabase';
import { getDemoImage } from '@/utils/demoImages';

export type Store = typeof dataStore;

type StoreRow = {
  id: string;
  name: string;
  address: string;
  whatsapp: string;
  hours: string;
  area: string;
  maps_url: string;
  cover_url: string | null;
  gallery_urls: string[] | null;
};

export const STORE_LOCAL_KEY = 'bangunrencana_store';

function readLocal(): Partial<Store> | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(STORE_LOCAL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Store>;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

let current: Store = { ...dataStore, ...(readLocal() ?? {}) };
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((cb) => cb());
}

export function getStore(): Store {
  return current;
}

/** Simpan info toko ke localStorage (fallback mode demo). */
export function setStoreLocal(patch: Store): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORE_LOCAL_KEY, JSON.stringify(patch));
    }
  } catch {
    // abaikan
  }
  current = { ...current, ...patch };
  notify();
}

export async function fetchStore(): Promise<Store> {
  if (!supabase) return current;
  const { data, error } = await supabase
    .from('store')
    .select('name,address,whatsapp,hours,area,maps_url,cover_url,gallery_urls')
    .eq('id', 'harun-jaya')
    .maybeSingle();
  if (error || !data) {
    console.warn('[storeService] Supabase gagal, pakai data lokal:', error?.message);
    return current;
  }
  const row = data as StoreRow;
  const demoCover = getDemoImage('store-cover');
  const demoGallery = [0, 1, 2]
    .map((i) => getDemoImage(`store-gallery-${i}`))
    .filter(Boolean) as string[];
  current = {
    name: row.name,
    address: row.address,
    whatsapp: row.whatsapp,
    hours: row.hours,
    area: row.area,
    maps_url: row.maps_url,
    cover_url: row.cover_url ?? demoCover ?? '',
    gallery_urls: (row.gallery_urls && row.gallery_urls.length > 0) ? row.gallery_urls : demoGallery,
  };
  notify();
  return current;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useStore(): Store {
  return useSyncExternalStore(subscribe, getStore, getStore);
}
