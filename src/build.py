#!/usr/bin/env python3
"""Builds ../index.html from page.html + app.js + the stream's own art and games (src/stream/).
--sync PATH first re-copies those shared files from a checkout of OurNightSky_IMAGES, branch live-stream."""
import html, json, pathlib, re, sys
S = pathlib.Path(__file__).resolve().parent
T = S / 'stream'
if '--sync' in sys.argv:
    R = pathlib.Path(sys.argv[sys.argv.index('--sync') + 1])
    for f in ('chars/cam.svg', 'chars/greg.svg', 'chars/sam.svg', 'chars/lines.js', 'chars/field.svg', 'games-data.js', 'sched-data.js'):
        (T / pathlib.Path(f).name).write_text((R / f).read_text())


def svg(name, pre):
    # unique ids, so several copies of a character can live on one page
    t = (T / name).read_text()
    t = re.sub(r'id="([^"]+)"', lambda m: f'id="{pre}{m.group(1)}"', t)
    t = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#{pre}{m.group(1)})', t)
    return re.sub(r'<svg ', '<svg aria-hidden="true" ', t, count=1)


# The shop: data/shop.json and img/shop/ come from scripts/update_shop.py
ITEMS = json.loads((S.parent / 'data/shop.json').read_text())['items']
FRONT = ('37176283', '37179949', '37178751', '37176525', '37179349', '37179827', '37176579', '37179807')  # the eight on the home page


def card(x, up=''):
    price = ('From ' if x['pmax'] > x['p'] else '') + f"${x['p']:.2f}"
    return (f'<a class="prod" data-k="{x["k"]}" href="https://ournightsky.printify.me/product/{x["id"]}" target="_blank" rel="noopener"><span class="ph">'
            f'<img src="{up}img/shop/{x["id"]}.jpg" width="600" height="600" loading="lazy" alt=""></span><b>{html.escape(x["t"])}</b><i>{price}</i></a>')


front = [x for i in FRONT for x in ITEMS if x['id'] == i]
front += [x for x in ITEMS if x not in front][:8 - len(front)]
h = (S / 'page.html').read_text().replace('__SHOP__', '\n'.join(card(x) for x in front))
h = h.replace('__RIG__', (T / 'rig.html').read_text().replace('<div id="stSleigh">', '', 1).rsplit('</div>', 1)[0].replace('__SAM_SVG2__', svg('sam.svg', 'r_')))
for k, f, p in (('__GREG__', 'greg.svg', 'g_'), ('__SAM__', 'sam.svg', 's_'), ('__SAM2__', 'sam.svg', 't_'), ('__SAM3__', 'sam.svg', 'v_'), ('__CAM__', 'cam.svg', 'c_')):
    h = h.replace(k, svg(f, p))
h = h.replace('__FIELD__', (T / 'field.svg').read_text())  # Greg & Sam in the field (made by chars/gen_field.py in the stream repo)
h = h.replace('/*__STREAM__*/', (T / 'games-data.js').read_text() + '\n' + (T / 'sched-data.js').read_text() + '\n' + (T / 'lines.js').read_text())
h = h.replace('/*__APP__*/', (S / 'app.js').read_text())
assert '__' not in re.sub(r'<script>.*?</script>', '', h, flags=re.S), 'a placeholder was not filled'
(S.parent / 'index.html').write_text(h)
print('index.html', len(h) // 1024, 'KB')

# Pages that carry the home page's menu bar: its markup and CSS are copied in from page.html, so the menu is changed in one place.
src = (S / 'page.html').read_text()
bar = src[src.index('<header class="bar">'):src.index('</header>') + 9]
css = src[src.index('/* top bar */'):src.index('/* the drive-in */')].strip()
# Everything the bar needs, so a page's own button and wrap styles don't change it.
css += '''
.bar .wrap{max-width:1280px;margin:0 auto;padding:0 var(--pad)}
.bar .btn{display:inline-flex;flex-direction:row;align-items:center;justify-content:center;margin:0;font:800 15px/1.2 Outfit,sans-serif;border:2px solid var(--red);border-radius:14px;background:var(--red);color:#fff;text-decoration:none}.bar .btn:hover{background:#f2666a;border-color:#f2666a}
.bar nav a[aria-current]{color:var(--ink);box-shadow:inset 0 -3px var(--teal)}
@media(max-width:860px){.bar .wrap{gap:8px}.bar nav{flex:1}.logo span{display:none}.bar nav a{padding:12px 8px}}
'''
# on a phone the menu scrolls sideways: bring the current page into view
js = "<script>(()=>{const n=document.querySelector('.bar nav'),c=n.querySelector('[aria-current]');if(c)n.scrollLeft=c.offsetLeft-n.offsetLeft-40})()</script>"
for page in ('weather', 'satellites', 'comets', 'hunt', 'classroom', 'stickers', 'newyear', 'app', 'lessons', 'shop'):
    f = S.parent / page / 'index.html'
    b = bar.replace('href="#top"', 'href="../"').replace('href="#', 'href="../#').replace('src="img/', 'src="../img/')
    b = re.sub(r'href="([a-z]+/)"', r'href="../\1"', b)
    # the page's own link is marked as the current one; pages that aren't in the menu have none
    b = re.sub(rf'(?: class="opt")? href="\.\./#?{page}/?"', ' href="./" aria-current="page"', b)
    t = f.read_text()
    t = re.sub(r'<!--BAR-->.*?<!--/BAR-->', lambda m: f'<!--BAR-->{b}{js}<!--/BAR-->', t, flags=re.S)
    t = re.sub(r'/\*BAR\*/.*?/\*/BAR\*/', lambda m: f'/*BAR*/{css}/*/BAR*/', t, flags=re.S)
    assert t.count('class="bar"') == 1 and css in t, f'{page} is missing the BAR markers'
    f.write_text(t)

# /shop/: every product, in groups
f = S.parent / 'shop/index.html'
t = f.read_text()
out = ''
for k, name, line in (('shirt', 'Shirts', 'Soft cotton, in regular and larger sizes.'), ('hat', 'Hats', 'Stitched, not printed. For sunny days and cold nights at the telescope.'), ('sticker', 'Stickers', 'For laptops, notebooks and telescope cases. Indoor use, not waterproof.'), ('art', 'For your wall', 'The night sky, ready to hang.')):
    L = [x for x in ITEMS if x['k'] == k]
    if L:
        out += f'<section id="{k}s"><h2>{name}</h2><p class="lead">{line}</p><div class="shopG">' + '\n'.join(card(x, '../') for x in L) + '</div></section>\n'
t = re.sub(r'<!--SHOP-->.*?<!--/SHOP-->', lambda m: f'<!--SHOP-->\n{out}<!--/SHOP-->', t, flags=re.S)
t = re.sub(r'/\*SHOP\*/.*?/\*/SHOP\*/', lambda m: '/*SHOP*/' + src[src.index('.shopG{'):src.index('/* end shop */')] + '/*/SHOP*/', t, flags=re.S)
f.write_text(t)
