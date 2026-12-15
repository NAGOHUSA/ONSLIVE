#!/usr/bin/env python3
"""Keep data/videos.json in step with the YouTube channel. No API key.
Default: reads YouTube's public feeds (newest 15 of each kind) and merges them in. Run by .github/workflows/videos.yml.
--full:  rebuilds the whole library with yt-dlp (pip install yt-dlp). Run by hand now and then; it also drops deleted videos."""
import datetime, json, pathlib, re, subprocess, sys, urllib.request
import xml.etree.ElementTree as ET

CH = 'SkspmJPDddA9Hjt60BsWgg'
POD = 'PLNk_jeKPX-cFDfR6WQOallQ4IDjvi3_J_'
OUT = pathlib.Path(__file__).resolve().parent.parent / 'data' / 'videos.json'
NS = {'a': 'http://www.w3.org/2005/Atom', 'y': 'http://www.youtube.com/xml/schemas/2015'}


def clean(t):
    return re.sub(r'\s+', ' ', re.sub(r'#\w+', '', t)).strip(' |-') or t.strip()


def kind(title, pod):
    t = title.lower()
    if pod or re.search(r'album|song|ceo greg|not an accident|devotion|faith|grace|worship', t):
        return 'faith'
    if re.search(r'firefl|fire fl|lightning bug|hummingbird|leaves|birds|sunset|clouds|bubbles', t):
        return 'backyard'
    if re.search(r"how to|when &|really mean|explained|this week|don.t miss|can.t miss|best night|clues|horizon|facts|supermoon 2026|break this down|hidden spiral", t):
        return 'guide'
    return 'sky'


def feed(pid):
    req = urllib.request.Request('https://www.youtube.com/feeds/videos.xml?playlist_id=' + pid, headers={'User-Agent': 'Mozilla/5.0'})
    root = ET.fromstring(urllib.request.urlopen(req, timeout=30).read())
    return [{'id': e.find('y:videoId', NS).text, 't': clean(e.find('a:title', NS).text), 'd': e.find('a:published', NS).text[:10]}
            for e in root.findall('a:entry', NS)]


def ytdlp(url):
    r = subprocess.run(['yt-dlp', '--flat-playlist', '-J', url], capture_output=True, text=True)
    return [x for x in json.loads(r.stdout)['entries'] if x]


KINDS = ('videos', 'shorts', 'streams')
old = json.loads(OUT.read_text()) if OUT.exists() else {k: [] for k in KINDS}
if '--full' in sys.argv:
    pod = {x['id'] for x in ytdlp('https://www.youtube.com/playlist?list=' + POD)}
    dates = {x['id']: x['d'] for k in KINDS for x in old[k] if x.get('d')}
    new = {}
    for k in KINDS:
        rows = []
        for x in ytdlp(f'https://www.youtube.com/channel/UC{CH}/{k}'):
            v = {'id': x['id'], 't': clean(x['title'])}
            if x.get('duration'):
                v['s'] = int(x['duration'])
            if (x.get('view_count') or 0) >= 1000:
                v['v'] = x['view_count']
            if x['id'] in dates:
                v['d'] = dates[x['id']]
            if k == 'videos':
                v['k'] = kind(x['title'], x['id'] in pod)
            rows.append(v)
        assert len(rows) >= len(old[k]) * .7, f'{k}: only {len(rows)} found, refusing to shrink the library'
        new[k] = rows
    old = new
for k, pre in (('videos', 'UULF'), ('shorts', 'UUSH'), ('streams', 'UULV')):
    try:
        got = feed(pre + CH)
    except Exception as e:
        print(k, 'feed skipped:', e)
        continue
    have = {x['id']: x for x in old[k]}
    fresh = []
    for x in got:
        if x['id'] in have:
            have[x['id']].update(t=x['t'], d=x['d'])
        else:
            if k == 'videos':
                x['k'] = kind(x['t'], False)
            fresh.append(x)
    old[k] = fresh + old[k]
    print(k, len(old[k]), '+', len(fresh))
old['streams'] = old['streams'][:24]
body = {k: old[k] for k in KINDS}
prev = json.loads(OUT.read_text()) if OUT.exists() else {}
if {k: prev.get(k) for k in KINDS} == body:
    print('no change')
    sys.exit()
stamp = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='minutes')
rows = ',\n'.join(f'"{k}":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False) for x in body[k]) + ']' for k in KINDS)
OUT.write_text('{\n' + rows + f',\n"updated":"{stamp}"\n}}\n')
