#!/usr/bin/env python3
"""Builds ../index.html from page.html + app.js + the stream's own art and games (src/stream/).
--sync PATH first re-copies those shared files from a checkout of OurNightSky_IMAGES, branch live-stream."""
import pathlib, re, sys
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


h = (S / 'page.html').read_text()
h = h.replace('__RIG__', (T / 'rig.html').read_text().replace('<div id="stSleigh">', '', 1).rsplit('</div>', 1)[0].replace('__SAM_SVG2__', svg('sam.svg', 'r_')))
for k, f, p in (('__GREG__', 'greg.svg', 'g_'), ('__SAM__', 'sam.svg', 's_'), ('__SAM2__', 'sam.svg', 't_'), ('__SAM3__', 'sam.svg', 'v_'), ('__CAM__', 'cam.svg', 'c_')):
    h = h.replace(k, svg(f, p))
h = h.replace('__FIELD__', (T / 'field.svg').read_text())  # Greg & Sam in the field (made by chars/gen_field.py in the stream repo)
h = h.replace('/*__STREAM__*/', (T / 'games-data.js').read_text() + '\n' + (T / 'sched-data.js').read_text() + '\n' + (T / 'lines.js').read_text())
h = h.replace('/*__APP__*/', (S / 'app.js').read_text())
assert '__' not in re.sub(r'<script>.*?</script>', '', h, flags=re.S), 'a placeholder was not filled'
(S.parent / 'index.html').write_text(h)
print('index.html', len(h) // 1024, 'KB')
