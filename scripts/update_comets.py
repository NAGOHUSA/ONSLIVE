#!/usr/bin/env python3
"""Refreshes data/comets-now.json, the list behind /comets/ ("Comets you can see right now"), the stream's `comets` screen
and the card on comets.ournightsky.us. Run once a day by .github/workflows/comets.yml; no keys needed.

WHICH comets and HOW BRIGHT come from data/comets-notes.json, a hand-kept file based on published observer reports.
NASA/JPL's own brightness predictions were tried first and were off by 2 to 4 magnitudes for most faint comets (Dec 2026),
and the observers' database (COBS) is licensed for non-commercial use only, so neither is used for the brightness.
WHERE each comet is, how far away and when to look come from NASA/JPL Horizons (one request per comet, a 3-week path).
Also listed: any comet NASA/JPL predicts brighter than AUTO that has no note yet, marked `predicted`, so a surprise bright
comet shows up by itself (one request to JPL's Small-Body Database plus a quick orbit sum here).

If JPL cannot be reached the old file is kept; the pages refuse a file that is more than 4 days old."""
import datetime as dt
import json
import math
import pathlib
import sys
import time
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'data' / 'comets-now.json'
NOTES = ROOT / 'data' / 'comets-notes.json'
UA = {'User-Agent': 'OurNightSky comets page (live.ournightsky.us)'}
LIMIT = 13.5      # faintest brightness listed (about what a Seestar-size smart telescope can stack)
PRE = 15.0        # looser limit for the quick first pass
AUTO = 9.0        # a comet JPL predicts this bright is listed even before anyone has written a note for it
STALE = 21        # days after its last brightness date that a comet is dropped
MIN_SUN = 28      # degrees from the Sun: closer than this it is lost in twilight
DAYS = 21
KEEP = 8
AU_MI, AU_KM = 92.955807, 149.597871   # millions
D2R = math.pi / 180

CONST = {'And': 'Andromeda', 'Ant': 'Antlia', 'Aps': 'Apus', 'Aqr': 'Aquarius', 'Aql': 'Aquila', 'Ara': 'Ara', 'Ari': 'Aries', 'Aur': 'Auriga', 'Boo': 'Boötes', 'Cae': 'Caelum', 'Cam': 'Camelopardalis', 'Cnc': 'Cancer', 'CVn': 'Canes Venatici', 'CMa': 'Canis Major', 'CMi': 'Canis Minor', 'Cap': 'Capricornus', 'Car': 'Carina', 'Cas': 'Cassiopeia', 'Cen': 'Centaurus', 'Cep': 'Cepheus', 'Cet': 'Cetus', 'Cha': 'Chamaeleon', 'Cir': 'Circinus', 'Col': 'Columba', 'Com': 'Coma Berenices', 'CrA': 'Corona Australis', 'CrB': 'Corona Borealis', 'Crv': 'Corvus', 'Crt': 'Crater', 'Cru': 'Crux', 'Cyg': 'Cygnus', 'Del': 'Delphinus', 'Dor': 'Dorado', 'Dra': 'Draco', 'Equ': 'Equuleus', 'Eri': 'Eridanus', 'For': 'Fornax', 'Gem': 'Gemini', 'Gru': 'Grus', 'Her': 'Hercules', 'Hor': 'Horologium', 'Hya': 'Hydra', 'Hyi': 'Hydrus', 'Ind': 'Indus', 'Lac': 'Lacerta', 'Leo': 'Leo', 'LMi': 'Leo Minor', 'Lep': 'Lepus', 'Lib': 'Libra', 'Lup': 'Lupus', 'Lyn': 'Lynx', 'Lyr': 'Lyra', 'Men': 'Mensa', 'Mic': 'Microscopium', 'Mon': 'Monoceros', 'Mus': 'Musca', 'Nor': 'Norma', 'Oct': 'Octans', 'Oph': 'Ophiuchus', 'Ori': 'Orion', 'Pav': 'Pavo', 'Peg': 'Pegasus', 'Per': 'Perseus', 'Phe': 'Phoenix', 'Pic': 'Pictor', 'Psc': 'Pisces', 'PsA': 'Piscis Austrinus', 'Pup': 'Puppis', 'Pyx': 'Pyxis', 'Ret': 'Reticulum', 'Sge': 'Sagitta', 'Sgr': 'Sagittarius', 'Sco': 'Scorpius', 'Scl': 'Sculptor', 'Sct': 'Scutum', 'Ser': 'Serpens', 'Sex': 'Sextans', 'Tau': 'Taurus', 'Tel': 'Telescopium', 'Tri': 'Triangulum', 'TrA': 'Triangulum Australe', 'Tuc': 'Tucana', 'UMa': 'Ursa Major', 'UMi': 'Ursa Minor', 'Vel': 'Vela', 'Vir': 'Virgo', 'Vol': 'Volans', 'Vul': 'Vulpecula'}


def get(u, tries=3):
    for k in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read().decode()
        except Exception as e:  # noqa: BLE001
            err = e
            time.sleep(4 * (k + 1))
    raise err


def jd(t):
    return t.timestamp() / 86400 + 2440587.5


def cal(j):
    return (dt.datetime(1970, 1, 1, tzinfo=dt.timezone.utc) + dt.timedelta(days=j - 2440587.5)).date().isoformat()


def earth(j):
    """Earth's place around the Sun (ecliptic x, y in au), good to about a hundredth of a degree."""
    n = j - 2451545.0
    g = (357.528 + 0.9856003 * n) * D2R
    lam = (280.460 + 0.9856474 * n + 1.915 * math.sin(g) + 0.020 * math.sin(2 * g)) * D2R
    r = 1.00014 - 0.01671 * math.cos(g) - 0.00014 * math.cos(2 * g)
    return -r * math.cos(lam), -r * math.sin(lam), 0.0


def helio(e, q, i, om, w, tp, j):
    """Comet's place around the Sun from its orbit (two-body sum; fine for a first pass)."""
    k = 0.01720209895
    t = j - tp
    if e < 0.999:
        a = q / (1 - e)
        m = k * t / a ** 1.5
        m = (m + math.pi) % (2 * math.pi) - math.pi      # nearest return
        x = m if e < 0.8 else math.pi * (1 if m >= 0 else -1) * 0.999 if abs(m) > 3 else m
        for _ in range(60):
            x -= (x - e * math.sin(x) - m) / (1 - e * math.cos(x))
        nu = 2 * math.atan2(math.sqrt(1 + e) * math.sin(x / 2), math.sqrt(1 - e) * math.cos(x / 2))
        r = a * (1 - e * math.cos(x))
    elif e > 1.001:
        a = q / (e - 1)
        m = k * t / a ** 1.5
        x = math.asinh(m / e) if abs(m) > 1 else m
        for _ in range(80):
            x -= (e * math.sinh(x) - x - m) / (e * math.cosh(x) - 1)
        nu = 2 * math.atan2(math.sqrt(e + 1) * math.sinh(x / 2), math.sqrt(e - 1) * math.cosh(x / 2))
        r = a * (e * math.cosh(x) - 1)
    else:                                                # parabola (Barker)
        w3 = 3 * k * t / (q * math.sqrt(2 * q))
        s = math.copysign(abs(w3 / 2 + math.sqrt(w3 * w3 / 4 + 1)) ** (1 / 3), 1)
        s = s - 1 / s
        nu = 2 * math.atan(s)
        r = q * (1 + s * s)
    u, O, I = nu + w * D2R, om * D2R, i * D2R
    return (r * (math.cos(O) * math.cos(u) - math.sin(O) * math.sin(u) * math.cos(I)),
            r * (math.sin(O) * math.cos(u) + math.cos(O) * math.sin(u) * math.cos(I)),
            r * math.sin(u) * math.sin(I), r)


def first_pass(now):
    d = json.loads(get('https://ssd-api.jpl.nasa.gov/sbdb_query.api?fields=full_name,pdes,name,prefix,e,q,i,om,w,tp,per_y,M1,K1&sb-kind=c'))
    j = jd(now)
    ex, ey, ez = earth(j)
    out = []
    for full, pdes, name, prefix, e, q, i, om, w, tp, per, m1, k1 in d['data']:
        if m1 is None or k1 is None or tp is None or prefix in ('D', 'X') or (pdes or '').count('-'):
            continue                                     # lost comets and fragments are left out
        try:
            x, y, z, r = helio(float(e), float(q), float(i), float(om), float(w), float(tp), j)
        except (ValueError, OverflowError, ZeroDivisionError):
            continue
        dl = math.dist((x, y, z), (ex, ey, ez))
        mag = float(m1) + 5 * math.log10(dl) + float(k1) * math.log10(r)
        if mag <= PRE:
            out.append((mag, pdes, full.strip(), name, per))
    return sorted(out)[:30]


def horizons(pdes, now):
    q = {'format': 'text', 'COMMAND': f"'DES={pdes};CAP;NOFRAG'", 'EPHEM_TYPE': 'OBSERVER', 'CENTER': "'500@399'",
         'START_TIME': f"'{now:%Y-%m-%d}'", 'STOP_TIME': f"'{now + dt.timedelta(days=DAYS):%Y-%m-%d}'", 'STEP_SIZE': "'1d'",
         'QUANTITIES': "'1,9,19,20,23,29'", 'CSV_FORMAT': 'YES', 'ANG_FORMAT': 'DEG', 'OBJ_DATA': 'YES'}
    t = get('https://ssd.jpl.nasa.gov/api/horizons.api?' + urllib.parse.urlencode(q))
    if '$$SOE' not in t:
        return None
    el = {}
    for key in ('EC', 'QR', 'TP', 'IN'):
        k = t.find(f' {key}=')
        if k >= 0:
            try:
                el[key] = float(t[k + len(key) + 2:].split()[0])
            except ValueError:
                pass
    rows = []
    for ln in t.split('$$SOE')[1].split('$$EOE')[0].strip().splitlines():
        c = [s.strip() for s in ln.split(',')]
        try:   # date, sun flag, moon flag, RA, Dec, T-mag, N-mag, r, rdot, delta, deldot, S-O-T, /r, constellation
            rows.append({'d': dt.datetime.strptime(c[0], '%Y-%b-%d %H:%M').date().isoformat(), 'ra': round(float(c[3]), 3), 'dec': round(float(c[4]), 3),
                         'mag': round(float(c[5]), 1), 'r': float(c[7]), 'rdot': float(c[8]), 'dl': float(c[9]), 'deldot': float(c[10]),
                         'sun': round(float(c[11]), 1), 'lead': c[12] == '/L', 'con': c[13]})
        except (ValueError, IndexError):
            continue
    name = ''
    for ln in t.splitlines():
        if ln.startswith('JPL/HORIZONS'):
            name = ' '.join(ln.split()[1:-2])
            break
    return (rows, el, name) if len(rows) > 3 else None


def sun_radec(j):
    n = j - 2451545.0
    g = (357.528 + 0.9856003 * n) * D2R
    lam = (280.460 + 0.9856474 * n + 1.915 * math.sin(g) + 0.020 * math.sin(2 * g)) * D2R
    eps = 23.439 * D2R
    return math.atan2(math.cos(eps) * math.sin(lam), math.cos(lam)) / D2R % 360, math.asin(math.sin(eps) * math.sin(lam)) / D2R


def altaz(ha, dec, lat):
    ha, dec, lat = ha * D2R, dec * D2R, lat * D2R
    alt = math.asin(math.sin(lat) * math.sin(dec) + math.cos(lat) * math.cos(dec) * math.cos(ha))
    az = math.atan2(-math.cos(dec) * math.sin(ha), math.sin(dec) * math.cos(lat) - math.cos(dec) * math.sin(lat) * math.cos(ha))
    return alt / D2R, az / D2R % 360


DIRS = ['north', 'north-northeast', 'northeast', 'east-northeast', 'east', 'east-southeast', 'southeast', 'south-southeast', 'south', 'south-southwest', 'southwest',
        'west-southwest', 'west', 'west-northwest', 'northwest', 'north-northwest']


def best_look(ra, dec, j, lat):
    """When is it highest in a dark sky (Sun 15 degrees down or more) for someone at this latitude? Local solar time, so it fits any longitude."""
    sra, sdec = sun_radec(j)
    best = None
    for step in range(0, 24 * 4):
        h = step / 4                                     # hours after local noon
        sha = h * 15
        if altaz(sha, sdec, lat)[0] > -15:
            continue
        alt, az = altaz((sha + sra - ra) % 360, dec, lat)
        if best is None or alt > best[0]:
            best = (alt, az, h)
    if best is None or best[0] < 12:
        return None
    alt, az, h = best
    part = 'evening' if h < 10 else 'morning' if h > 14 else 'night'
    clock = (12 + h) % 24
    hh, ap = int(clock) % 12 or 12, 'PM' if 12 <= clock < 24 and clock >= 12 else 'AM'
    when = {'evening': 'as soon as it is fully dark', 'morning': 'before the first light of dawn'}.get(part, f'around {hh} {ap}')
    return {'part': part, 'alt': round(alt), 'dir': DIRS[int((az + 11.25) // 22.5) % 16], 'when': when}


def how(mag):
    if mag <= 5.5:
        return 'eye', 'Your own eyes, from a dark place'
    if mag <= 8.5:
        return 'bino', 'Binoculars'
    if mag <= 11:
        return 'scope', 'A backyard telescope'
    return 'smart', 'A smart telescope or camera that stacks pictures'


def mag_on(mags, day):
    """Brightness on a day from the hand-kept [date, magnitude] points (straight line between them, flat outside)."""
    pts = [(dt.date.fromisoformat(d), m) for d, m in mags]
    if day <= pts[0][0]:
        return pts[0][1]
    for (d0, m0), (d1, m1) in zip(pts, pts[1:]):
        if day <= d1:
            return m0 + (m1 - m0) * (day - d0).days / max(1, (d1 - d0).days)
    return pts[-1][1]


def main():
    now = dt.datetime.now(dt.timezone.utc)
    today = now.date()
    notes = {k: v for k, v in json.loads(NOTES.read_text()).items() if not k.startswith('_')} if NOTES.exists() else {}
    try:
        cands = first_pass(now)
    except Exception as e:  # noqa: BLE001
        print('first pass failed', e, file=sys.stderr)
        cands = []
    todo = [(k, v['des'], v) for k, v in notes.items() if v.get('mags') and (today - dt.date.fromisoformat(v['mags'][-1][0])).days <= STALE]
    have = {k for k, _, _ in todo}
    for mag, pdes, full, name, per in cands:             # a bright one nobody has written a note for yet
        if mag <= AUTO and pdes.replace(' ', '') not in notes:
            todo.append((pdes.replace(' ', ''), pdes, None))
    comets, failed = [], 0
    j = jd(now)
    for cid, des, note in todo:
        try:
            got = horizons(des, now)
        except Exception as e:  # noqa: BLE001
            print('horizons failed', des, e, file=sys.stderr)
            got = None
        time.sleep(1.2)                                  # be gentle with JPL
        if not got:
            failed += 1
            continue
        rows, el, full = got
        for r in rows:                                   # observers' brightness when there is a note, JPL's prediction when not
            r['m'] = round(mag_on(note['mags'], dt.date.fromisoformat(r['d'])), 1) if note else r['mag']
        t = rows[0]
        if t['m'] > LIMIT or t['sun'] < MIN_SUN or (not note and t['m'] > AUTO):
            continue
        north, south = best_look(t['ra'], t['dec'], j, 38), best_look(t['ra'], t['dec'], j, -33)
        if not north and not south:
            continue
        peri = el.get('TP')
        ec = el.get('EC', 1)
        period = el['QR'] / (1 - ec) if ec < 0.98 and 'QR' in el else None
        period = round(period ** 1.5, 1) if period else None
        approx = False
        if peri and period and ec < 0.98:                # JPL may list an older return: step to the one nearest today
            n = round((j - peri) / (period * 365.25))
            approx, peri = n != 0, peri + n * period * 365.25
        if approx:
            peri = None                                  # not exact enough to print; the note's own date is used when there is one
        if note and note.get('peri'):
            peri, approx = jd(dt.datetime.fromisoformat(note['peri']).replace(tzinfo=dt.timezone.utc)), False
        if ec < 0.2:
            peri = None                                  # a nearly round path has no real "closest to the Sun" day
        kind, tool = how(t['m'])
        wk = rows[min(7, len(rows) - 1)]
        c = {'id': cid, 'name': full, 'mag': t['m'], 'predicted': not note, 'how': kind, 'tool': tool,
             'con': CONST.get(t['con'], t['con']), 'ra': t['ra'], 'dec': t['dec'], 'sun': t['sun'],
             'earth_mi': round(t['dl'] * AU_MI, 1), 'earth_km': round(t['dl'] * AU_KM, 1), 'sun_mi': round(t['r'] * AU_MI, 1),
             'light_min': round(t['dl'] * 8.3167, 1), 'closer': t['deldot'] < 0,
             'trend': 'brighter' if wk['m'] < t['m'] - 0.15 else 'fainter' if wk['m'] > t['m'] + 0.15 else 'steady',
             'peri': cal(peri) if peri else None, 'peri_past': bool(peri and peri < j), 'period_y': period,
             'north': north, 'south': south, 'path': [[r['d'], r['ra'], r['dec'], r['m']] for r in rows]}
        if note:
            c.update({k: note[k] for k in ('nick', 'hook', 'facts', 'img', 'src') if k in note})
        comets.append(c)
    if todo and failed == len(todo):
        sys.exit('JPL Horizons could not be reached; keeping the old file')
    comets.sort(key=lambda c: c['mag'])
    data = {'updated': now.strftime('%Y-%m-%dT%H:%M:%SZ'), 'source': 'Positions and distances: NASA/JPL Horizons. Brightness: published observer reports (see each comet).',
            'limit': LIMIT, 'comets': comets[:KEEP]}
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(len(todo), 'checked,', len(comets), 'listed:', ', '.join(f"{c['name']} {c['mag']}" for c in comets[:KEEP]))


if __name__ == '__main__':
    main()
