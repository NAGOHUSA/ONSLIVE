#!/usr/bin/env python3
"""Refreshes the shop on this site (and on the stream) from ournightsky.printify.me. No keys.
  python3 scripts/update_shop.py                 -> data/shop.json, img/shop/<id>.jpg
  python3 src/build.py                           -> puts the products on the home page and /shop/
  python3 scripts/update_shop.py --stream PATH   -> also copies them to a checkout of the stream repo (PATH/shop/)
New products are found on the shop's first page (newest first); known ones are looked up one by one, and one that is gone (404) is dropped.
Needs: pip install pillow"""
import html, io, json, pathlib, re, shutil, sys, time, urllib.error, urllib.request
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent
SHOP = 'https://ournightsky.printify.me'
DATA, IMG = R / 'data/shop.json', R / 'img/shop'


def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (OurNightSky shop refresh)'}), timeout=30).read()


def kind(t):
    t = t.lower()
    return 'sticker' if 'sticker' in t else 'hat' if re.search(r'\b(hat|beanie|cap)\b', t) else 'shirt' if 'shirt' in t else 'art'


old = json.loads(DATA.read_text())['items'] if DATA.exists() else []
ids = list(dict.fromkeys(re.findall(r'/product/(\d+)', get(SHOP).decode())))
assert ids, 'no products found on the shop page: nothing changed'
ids += [x for x in [o['id'] for o in old] + [a for a in sys.argv[1:] if a.isdigit()] if x not in ids]
IMG.mkdir(parents=True, exist_ok=True)
items = []
for i in ids:
    try:
        h = get(f'{SHOP}/product/{i}').decode()
    except urllib.error.HTTPError as e:
        if e.code == 404:
            print('gone', i); continue
        raise
    og = dict(re.findall(r'<meta property="og:(title|image)" content="([^"]*)"', h))
    t = html.unescape(og['title']).split(' | ')[0].strip()
    p = sorted({int(x) for x in re.findall(r'\\"retailPrice\\":(\d+)', h)})
    im = Image.open(io.BytesIO(get(html.unescape(og['image'])))).convert('RGB').resize((600, 600), Image.LANCZOS)
    im.save(IMG / f'{i}.jpg', quality=84, optimize=True, progressive=True)
    items.append({'id': i, 't': t, 'k': kind(t), 'p': p[0] / 100, 'pmax': p[-1] / 100})
    print(i, items[-1]['k'], t, p); time.sleep(.4)
DATA.write_text(json.dumps({'shop': SHOP, 'items': items}, indent=1) + '\n')
for f in IMG.glob('*.jpg'):
    if f.stem not in ids and f.stem != 'share': f.unlink()
if '--stream' in sys.argv:
    S = pathlib.Path(sys.argv[sys.argv.index('--stream') + 1]) / 'shop'
    S.mkdir(exist_ok=True)
    for f in S.glob('*.jpg'): f.unlink()
    for x in items: shutil.copy(IMG / f"{x['id']}.jpg", S)
    (S / 'shop.js').write_text('window.ONS_SHOP=' + json.dumps(items, separators=(',', ':')) + ';\n')
