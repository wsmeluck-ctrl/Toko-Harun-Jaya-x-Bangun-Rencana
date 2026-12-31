import fs from 'node:fs';
const raw = fs.readFileSync('data/harga_asli.txt', 'utf8');
const lines = raw.split(/\r?\n/);
const products = [];
const seen = new Set();
let section = '';
let keramikSeries = '';
let keramikSize = '';

function priceToInt(s) {
  let t = s.replace(/Rp/gi, '').replace(/\./g, '').replace(/,/g, '').trim();
  if (t.startsWith('v')) t = t.slice(1);
  const m = t.match(/\d+/);
  return m ? parseInt(m[0], 10) : null;
}
function unitFrom(s) {
  if (/m2\(/i.test(s) || /\/m2/i.test(s)) return 'm²';
  if (/\/lembar/i.test(s)) return 'lembar';
  if (/\/buah/i.test(s)) return 'buah';
  if (/\/sak/i.test(s)) return 'sak';
  if (/\/kg/i.test(s)) return 'kg';
  if (/\/dus/i.test(s)) return 'dus';
  if (/\/batang/i.test(s)) return 'batang';
  if (/\/kaleng/i.test(s)) return 'kaleng';
  return null;
}

for (const rawLine of lines) {
  const line = rawLine.trim();
  if (!line) continue;

  const secMatch = line.match(/^Daftar Harga (Keramik .*?)(?: Ukuran (\d+)\s*[x×]\s*(\d+))?$/i);
  if (secMatch) {
    keramikSeries = secMatch[1].replace(/\s+/g, ' ').trim();
    if (secMatch[2] && secMatch[3]) keramikSize = `${secMatch[2]}×${secMatch[3]}`;
    section = line;
    continue;
  }
  const ukMatch = line.match(/^uk\s*(\d+)\s*[x×]\s*(\d+)$/i);
  if (ukMatch) {
    keramikSize = `${ukMatch[1]}×${ukMatch[2]}`;
    continue;
  }
  if (line.startsWith('Spesifikasi') || line === 'Seng gelombang') {
    section = line;
    continue;
  }
  if (line.includes('ceil(') && !/Rp/i.test(line)) continue;

  const parts = line.split('\t').map(p => p.trim()).filter(Boolean);
  let priceToken = null;
  for (const p of parts) {
    if (/Rp/i.test(p) || /^v\d/.test(p)) { priceToken = p; break; }
  }
  if (!priceToken) continue;
  const price = priceToInt(priceToken);
  if (price === null) continue;

  let unit = unitFrom(priceToken) || unitFrom(parts.join(' '));
  if (!unit) {
    if (/paku/i.test(line)) unit = 'kg';
    else if (/keramik/i.test(line)) unit = 'm²';
    else unit = 'buah';
  }

  let nameParts = parts.filter(p => p !== priceToken && !/Rp/i.test(p) && !/^ceil/i.test(p) && !/[×÷]/.test(p));
  let name = nameParts.join(' ').replace(/\s+/g, ' ').trim();

  // For keramik rows: combine series + size + variant name (strip leading "Keramik" duplicate)
  if (/^Keramik\b/i.test(name)) {
    const variant = name.replace(/^Keramik\s+/i, '').trim();
    if (keramikSeries) {
      name = `${keramikSeries} ${keramikSize ? keramikSize + ' ' : ''}${variant}`;
    } else if (keramikSize) {
      name = `Keramik ${keramikSize} ${variant}`;
    }
  } else if (keramikSeries && keramikSize && !/^Keramik/i.test(name)) {
    // e.g. "Alpha blue, green KW- A"
    name = `${keramikSeries} ${keramikSize} ${name}`;
  }

  // For seng lines: add "Seng Gelombang" prefix
  if (/^\d+[.,]?\d*\s*mm/i.test(name)) {
    name = 'Seng Gelombang ' + name;
  }

  // For cat lines: brand may be first part
  if (/Dulux|Nippon Paint|Avian/i.test(name)) {
    name = 'Cat ' + name;
  }

  if (!name || name === section) continue;
  name = name.replace(/\s+/g, ' ').trim();

  const key = name.toLowerCase() + '|' + unit + '|' + price;
  if (seen.has(key)) continue;
  seen.add(key);
  products.push({ name, unit, price });
}

fs.writeFileSync('data/harga_parsed.json', JSON.stringify(products, null, 2), 'utf8');
console.log('COUNT', products.length);
console.log(products.slice(0, 12).map(p => `${p.name} | ${p.unit} | ${p.price}`).join('\n'));
