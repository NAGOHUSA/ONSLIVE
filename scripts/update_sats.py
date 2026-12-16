#!/usr/bin/env python3
"""Refreshes data/sats.json, the orbit data behind /satellites/. Run twice a day by .github/workflows/sats.yml; no keys needed.
CelesTrak first (it blocks heavy users: never ask more than a few times a day), then wheretheiss.at (space station) or tle.ivanstanojevic.me.
A set is only replaced by a newer one, and forecasts for a later day are refused: space station boosts make those wrong."""
import datetime as dt
import json
import pathlib
import time
import urllib.request

F = pathlib.Path(__file__).resolve().parent.parent / 'data' / 'sats.json'
IDS = [25544, 48274, 20580, 49260, 43013, 54754, 58928, 60133]


def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'OurNightSky satellites page (live.ournightsky.us)'}), timeout=25).read().decode()


def epoch(l):
    return dt.datetime(2000 + int(l[0][18:20]), 1, 1, tzinfo=dt.timezone.utc) + dt.timedelta(days=float(l[0][20:32]) - 1)


def good(i, l):
    try:
        age = dt.datetime.now(dt.timezone.utc) - epoch(l)
        return len(l) == 2 and l[0][0] == '1' and l[1][0] == '2' and int(l[0][2:7]) == int(l[1][2:7]) == i and dt.timedelta(days=-1) < age < dt.timedelta(days=14)
    except (ValueError, IndexError):
        return False


def celestrak(i):
    return [x.strip() for x in get(f'https://celestrak.org/NORAD/elements/gp.php?CATNR={i}&FORMAT=TLE').splitlines() if x[:2] in ('1 ', '2 ')]


def backup(i):
    d = json.loads(get('https://api.wheretheiss.at/v1/satellites/25544/tles' if i == 25544 else f'https://tle.ivanstanojevic.me/api/tle/{i}'))
    return [d['line1'], d['line2']]


def main():
    old = json.loads(F.read_text()) if F.exists() else {'sats': {}}
    sats, ct = dict(old['sats']), True
    for i in IDS:
        for name, f in (('CelesTrak', celestrak), ('backup', backup)):
            if name == 'CelesTrak' and not ct:
                continue
            try:
                l = f(i)
                if not good(i, l):
                    raise ValueError('not usable')
            except Exception as e:
                print(i, name, 'failed:', e)
                ct = ct and name != 'CelesTrak'
                continue
            if str(i) not in sats or epoch(l) > epoch(sats[str(i)]):
                sats[str(i)] = l
            print(i, name, epoch(sats[str(i)]).isoformat(timespec='minutes'))
            break
        time.sleep(4)
    if sats != old['sats']:
        F.write_text(json.dumps({'updated': int(time.time() * 1000), 'sats': sats}, indent=1) + '\n')


main()
