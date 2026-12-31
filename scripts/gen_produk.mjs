import fs from 'node:fs';
const items = JSON.parse(fs.readFileSync('data/harga_parsed.json', 'utf8'));

const legacy = [
  { id: 'P-01', name: 'Semen Gresik 40 kg', category: 'Semen', unit: 'sak', price: 52000, spec: '40 KG', description: 'Semen Portland 40 kg', specs: ['40 kg/sak', 'Semen Portland'], fungsi: 'Campuran adukan & perekat', wireframe_kind: 'semen' },
  { id: 'P-03', name: 'Pasir Pasang', category: 'Agregat', unit: 'm³', price: 250000, spec: 'PER M³', description: 'Pasir untuk adukan', specs: ['1 m³', 'Pasir halus pasang'], fungsi: 'Adukan pasangan & plester', wireframe_kind: 'pasir' },
  { id: 'P-04', name: 'Bata Merah', category: 'Bata', unit: 'buah', price: 900, spec: 'PER BUAH', description: 'Bata merah press', specs: ['Bata press', '± 70 buah/m²'], fungsi: 'Dinding pasangan bata', wireframe_kind: 'bata' },
  { id: 'P-05', name: 'Keramik 40×40 cm', category: 'Keramik', unit: 'dus', price: 65000, spec: '40×40 CM', description: 'Isi 6 keping per dus (1.44 m²)', specs: ['40×40 cm', '6 keping/dus', '1.44 m²/dus'], fungsi: 'Lantai ruangan', wireframe_kind: 'keramik' },
  { id: 'P-06', name: 'Cat Nippon Vinilex Pro White 5 kg', category: 'Cat', unit: 'kaleng', price: 120000, spec: '5 KG', description: 'Cat interior, coverage ~10 m²/L', specs: ['5 kg/kaleng', 'Coverage ±10 m²/L'], fungsi: 'Cat interior dinding', wireframe_kind: 'cat' },
  { id: 'P-08', name: 'Semen Perekat Keramik', category: 'Perekat', unit: 'sak', price: 65000, spec: '40 KG', description: 'Perekat keramik 40 kg', specs: ['40 kg/sak', 'Perekat keramik'], fungsi: 'Perekat pemasangan keramik', wireframe_kind: 'semen' },
  { id: 'P-09', name: 'Nat Keramik', category: 'Perekat', unit: 'kg', price: 15000, spec: '1 KG', description: 'Nat keramik 1 kg', specs: ['1 kg/kemasan', 'Nat keramik'], fungsi: 'Pengisi celah antar keramik', wireframe_kind: 'semen' },
  { id: 'P-16', name: 'Bata Hebel 60×20×10 cm', category: 'Bata', unit: 'buah', price: 9500, spec: '60×20×10 CM', description: 'Bata hebel', specs: ['60×20×10 cm', '8,3 buah/m²'], fungsi: 'Dinding pasangan bata', wireframe_kind: 'bata' },
  { id: 'P-02', name: 'Semen Tiga Roda 40 kg', category: 'Semen', unit: 'sak', price: 49000, spec: '40 KG', description: 'Semen Portland 40 kg', specs: ['40 kg/sak', 'Semen Portland'], fungsi: 'Campuran adukan & perekat', wireframe_kind: 'semen' },
  { id: 'P-07', name: 'Cat Avian Avitex Super White 5 kg', category: 'Cat', unit: 'kaleng', price: 137000, spec: '5 KG', description: 'Cat interior ekonomis', specs: ['5 kg/kaleng', 'Cat interior ekonomis'], fungsi: 'Cat interior dinding', wireframe_kind: 'cat' },
  { id: 'P-10', name: 'Pasir Beton', category: 'Agregat', unit: 'm³', price: 270000, spec: 'PER M³', description: 'Pasir untuk cor', specs: ['1 m³', 'Pasir kasar cor'], fungsi: 'Campuran beton', wireframe_kind: 'pasir' },
  { id: 'P-11', name: 'Batu Split', category: 'Agregat', unit: 'm³', price: 300000, spec: '1–2 CM', description: 'Batu split 1-2 cm', specs: ['1 m³', 'Ukuran 1-2 cm'], fungsi: 'Agregat beton', wireframe_kind: 'pasir' },
  { id: 'P-12', name: 'Besi Beton 8 mm', category: 'Besi', unit: 'batang', price: 38000, spec: '8 MM · 12 M', description: 'Besi beton 8mm, 12m (SRB SNI)', specs: ['8 mm', 'Panjang 12 m'], fungsi: 'Tulangan beton', wireframe_kind: 'besi' },
  { id: 'P-13', name: 'Besi Beton 10 mm', category: 'Besi', unit: 'batang', price: 57600, spec: '10 MM · 12 M', description: 'Besi beton 10mm, 12m (SRB SNI)', specs: ['10 mm', 'Panjang 12 m'], fungsi: 'Tulangan beton', wireframe_kind: 'besi' },
  { id: 'P-14', name: 'Pipa PVC 3 inch', category: 'Plumbing', unit: 'batang', price: 35000, spec: '3 INCH · 4 M', description: 'Pipa PVC 3 inch, 4m', specs: ['3 inch', 'Panjang 4 m'], fungsi: 'Saluran air', wireframe_kind: 'pipa' },
  { id: 'P-15', name: 'Kran Air', category: 'Plumbing', unit: 'buah', price: 30000, spec: 'STANDAR', description: 'Kran air standar', specs: ['Kuningan', '1/2 inch'], fungsi: 'Keran air', wireframe_kind: 'pipa' },
];

function categoryOf(name) {
  const n = name.toLowerCase();
  if (n.includes('paku')) return 'Paku';
  if (n.includes('besi beton')) return 'Besi';
  if (n.includes('keramik')) return 'Keramik';
  if (n.includes('cat') || n.includes('dulux') || n.includes('nippon') || n.includes('avian')) return 'Cat';
  if (n.includes('seng')) return 'Atap';
  if (n.includes('genteng')) return 'Atap';
  if (n.includes('baja ringan')) return 'Atap';
  if (n.includes('reng')) return 'Atap';
  if (n.includes('gypsum')) return 'Gypsum';
  if (n.includes('perekat')) return 'Perekat';
  if (n.includes('nat')) return 'Perekat';
  return 'Lainnya';
}
function wireframeOf(cat) {
  if (cat === 'Semen' || cat === 'Perekat') return 'semen';
  if (cat === 'Agregat') return 'pasir';
  if (cat === 'Bata') return 'bata';
  if (cat === 'Keramik') return 'keramik';
  if (cat === 'Cat') return 'cat';
  if (cat === 'Besi' || cat === 'Paku' || cat === 'Atap') return 'besi';
  if (cat === 'Plumbing') return 'pipa';
  return 'bata';
}
function fungsiOf(cat) {
  const map = { Gypsum: 'Plafon & partisi ruangan', Atap: 'Penutup/rangka atap', Keramik: 'Pelapis lantai & dinding', Cat: 'Pewarnaan interior/eksterior', Perekat: 'Perekat & nat pemasangan', Paku: 'Pengikat material', Besi: 'Tulangan beton', Lainnya: 'Material bangunan' };
  return map[cat] || 'Material bangunan';
}
function specsOf(item, cat) {
  const specs = [item.unit, cat];
  const sizeMatch = item.name.match(/\d+(?:[.,]\d+)?\s*(?:mm|cm|m|kg|inch|m²|m2)/i);
  if (sizeMatch) specs.unshift(sizeMatch[0]);
  return specs;
}

const legacyIds = new Set(legacy.map((p) => p.id));

// filter parsed items that are not essentially legacy duplicates by name
const skipNames = new Set(['keramik', 'perekat keramik', 'nat keramik', 'gypsum', 'genteng', 'baja ringan', 'reng']);
const parsed = items
  .map((it) => {
    const name = it.name.replace(/\s*m2\(\d+\/dos\)\s*/gi, ' ').replace(/\s+/g, ' ').trim();
    return { ...it, name, category: categoryOf(name) };
  })
  .filter((it) => !skipNames.has(it.name.toLowerCase()))
  .filter((it) => !legacy.some((l) => l.name.toLowerCase() === it.name.toLowerCase()));

const list = legacy.map((p) => ({ ...p, price_status: 'confirmed', related_ids: [] }));
parsed.forEach((it, i) => {
  const cat = it.category;
  list.push({
    id: 'P-' + String(100 + i).padStart(3, '0'),
    name: it.name,
    category: cat,
    unit: it.unit,
    price: it.price,
    price_status: 'confirmed',
    spec: it.unit.toUpperCase(),
    description: it.name,
    specs: specsOf(it, cat),
    fungsi: fungsiOf(cat),
    wireframe_kind: wireframeOf(cat),
    related_ids: [],
  });
});

// related_ids: up to 3 same category
const byCat = {};
for (const p of list) {
  if (!byCat[p.category]) byCat[p.category] = [];
  byCat[p.category].push(p.id);
}
for (const p of list) {
  const siblings = (byCat[p.category] || []).filter((id) => id !== p.id);
  p.related_ids = siblings.slice(0, 3);
}

const lines = [];
lines.push("import type { Product } from '@/types';");
lines.push('');
lines.push('export const produk: Product[] = [');
for (const p of list) {
  lines.push('  {');
  lines.push(`    id: '${p.id}',`);
  lines.push(`    name: ${JSON.stringify(p.name)},`);
  lines.push(`    category: ${JSON.stringify(p.category)},`);
  lines.push(`    unit: ${JSON.stringify(p.unit)},`);
  lines.push(`    price: ${p.price},`);
  lines.push(`    price_status: 'confirmed',`);
  lines.push(`    spec: ${JSON.stringify(p.spec)},`);
  lines.push(`    description: ${JSON.stringify(p.description)},`);
  lines.push(`    specs: ${JSON.stringify(p.specs)},`);
  lines.push(`    fungsi: ${JSON.stringify(p.fungsi)},`);
  lines.push(`    wireframe_kind: '${p.wireframe_kind}',`);
  lines.push(`    related_ids: ${JSON.stringify(p.related_ids)},`);
  lines.push('  },');
}
lines.push('];');
lines.push('');
fs.writeFileSync('src/data/produk.ts', lines.join('\n'), 'utf8');
console.log('written', list.length, 'legacy', legacy.length, 'parsed', parsed.length);
