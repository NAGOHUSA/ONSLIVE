#!/usr/bin/env python3
"""Sets "android": true in data/apps.json once Google Play shows the Our Night Sky app.
The stream (scene `apps`), the home page's app section and /app/ all wait for this flag.
It only ever switches the flag on; switch it off by hand if the app is ever pulled."""
import json, pathlib, urllib.request, urllib.error, datetime
P = pathlib.Path(__file__).resolve().parent.parent / 'data' / 'apps.json'
d = json.loads(P.read_text())
if d.get('android'):
    raise SystemExit('already on')
url = d['play'] + '&hl=en_US&gl=US'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36'})
try:
    with urllib.request.urlopen(req, timeout=30) as r:
        code, body = r.status, r.read().decode('utf-8', 'replace')
except urllib.error.HTTPError as e:
    code, body = e.code, ''
print('Google Play answered', code)
if code == 200 and 'Our Night Sky' in body and 'nagohcreative.ournightsky' in body:
    now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ')
    d['android'] = True
    d['android_since'] = now
    d['checked'] = now
    P.write_text(json.dumps(d, indent=2) + '\n')
    print('Android app is live: flag switched on')
