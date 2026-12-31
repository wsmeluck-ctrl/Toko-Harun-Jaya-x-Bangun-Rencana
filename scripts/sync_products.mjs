import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

// load env
const raw = fs.readFileSync('.env', 'utf8');
for (const line of raw.split(/\r?\n/)) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m) process.env[m[1]] = m[2].trim();
}

// import local data by evaluating generated file? Instead parse from a JSON dump.
// We'll read produk.ts? Simpler: regenerate a JSON from the TS by importing via dynamic import with strip types.
const mod = await import(pathToFileURL(process.cwd() + '/src/data/produk.ts').href);
const produk = mod.produk;

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const sb = createClient(url, key, { auth: { persistSession: false } });

// delete all existing
const { error: delErr } = await sb.from('produk').delete().neq('id', '');
console.log('delete error:', delErr?.message);

const rows = produk.map((p) => ({
  id: p.id,
  name: p.name,
  category: p.category,
  unit: p.unit,
  price: p.price,
  price_status: p.price_status,
  description: p.description ?? null,
  image_url: p.image_url ?? null,
}));

// upsert in chunks
const CHUNK = 50;
for (let i = 0; i < rows.length; i += CHUNK) {
  const chunk = rows.slice(i, i + CHUNK);
  const { error } = await sb.from('produk').upsert(chunk, { onConflict: 'id' });
  if (error) console.error('upsert error:', error.message);
  else console.log('upserted', i + chunk.length, '/', rows.length);
}
console.log('done');
