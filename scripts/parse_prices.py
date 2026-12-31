import re, json

raw = open('data/harga_asli.txt', encoding='utf-8').read()
lines = [l.rstrip('\n') for l in raw.splitlines()]

products = []
seen = set()

def price_to_int(s):
    s = s.replace('Rp','').replace('.','').replace(',','').strip()
    # handle v82.000
    if s.startswith('v'):
        s = s[1:]
    # remove trailing non-digits
    m = re.search(r'\d+', s)
    return int(m.group()) if m else None

def unit_from_price_suffix(s):
    m = re.search(r'/(\w[\w²]*)', s)
    return m.group(1) if m else None

current_section = ''
for line in lines:
    line = line.strip()
    if not line:
        continue
    if line.startswith('Daftar Harga') or line.startswith('Spesifikasi') or line.startswith('uk ') or line.startswith('Uk '):
        current_section = line
        continue
    if 'ceil(' in line or '×' in line and 'Rp' not in line:
        # formula line, skip for product? but some have price at end
        pass
    # tab split
    parts = [p.strip() for p in line.split('\t')]
    # find price token
    price_token = None
    for p in parts:
        if 'Rp' in p or p.strip().startswith('v') and '000' in p:
            price_token = p
            break
    if not price_token:
        # maybe price in last part with Rp
        for p in reversed(parts):
            if 'Rp' in p:
                price_token = p
                break
    if not price_token:
        continue
    price = price_to_int(price_token)
    if price is None:
        continue
    unit = unit_from_price_suffix(price_token)
    # name: first non-empty part that isn't price
    name_parts = [p for p in parts if p and p != price_token and 'Rp' not in p]
    # remove formula-like
    name_parts = [p for p in name_parts if not p.startswith('ceil') and '×' not in p and '÷' not in p]
    name = ' '.join(name_parts).strip()
    if not name:
        # fallback: use section
        name = current_section
    if not name or name in seen:
        # allow duplicates? skip exact dup names
        pass
    # clean name
    name = re.sub(r'\s+', ' ', name)
    if not name:
        continue
    if unit is None:
        # infer from name? default 'buah'
        unit = 'buah'
    key = (name, unit, price)
    if key in seen:
        continue
    seen.add(key)
    products.append({'name': name, 'unit': unit, 'price': price, 'section': current_section})

print(json.dumps(products, ensure_ascii=False, indent=2))
print('COUNT', len(products))
