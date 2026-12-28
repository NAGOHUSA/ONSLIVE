// Space weather in plain words. All live data is NOAA SWPC (free, no key). Every block stands alone: if one feed fails, only that block says so.
// Test: ?kp=6 pretends the storm meter and tonight's forecast are at that level.
(() => {
'use strict';
const $ = (id) => document.getElementById(id), N = 'https://services.swpc.noaa.gov/';
const qs = new URLSearchParams(location.search), fake = qs.has('kp') ? +qs.get('kp') : null;
const get = async (u) => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); return r.json(); };
const utc = (t) => Date.parse(/Z$/.test(t) ? t : t.replace(' ', 'T') + 'Z');
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
const row = {}; let town = store.get('ons_town'), rows = [], kp = null;
const num = (k, v) => { row[k] = v; $('nums').replaceChildren(...Object.entries(row).map(([a, b]) => { const d = document.createElement('div'), t = document.createElement('dt'), x = document.createElement('dd'); t.textContent = a; x.textContent = b; d.append(t, x); return d; })); };

// NOAA's storm scale: Kp 5 = G1 ... Kp 9 = G5. Feeds round to thirds (4.67 counts as 5-).
const level = (k) => k >= 8.67 ? ['hot', 'Extreme storm', 5] : k >= 7.67 ? ['hot', 'Severe storm', 4] : k >= 6.67 ? ['hot', 'Strong storm', 3] : k >= 5.67 ? ['warm', 'Moderate storm', 2] : k >= 4.67 ? ['warm', 'Minor storm', 1] : k >= 3.67 ? ['warm', 'A little unsettled', 0] : ['', 'Quiet', 0];
const SAY = { Quiet: ['All quiet up there', "Nothing big is hitting Earth right now. Auroras are staying near the poles."],
  'A little unsettled': ['A little unsettled', 'Earth is feeling a light gust from the Sun. Auroras may be brighter in the far north and far south.'],
  'Minor storm': ['A minor storm is on', 'Auroras may reach the northern edge of the United States.'],
  'Moderate storm': ['A moderate storm is on', 'Auroras may reach places like New York and Idaho.'],
  'Strong storm': ['A strong storm is on', 'Auroras may reach places like Illinois and Oregon. Go look if your sky is dark.'],
  'Severe storm': ['A severe storm is on', 'Auroras may reach as far south as Alabama and northern California. Go look if your sky is dark.'],
  'Extreme storm': ['An extreme storm is on', 'This is rare. Auroras may reach as far south as Florida and Texas. Go look if your sky is dark.'] };

function meter(k) {
  const a = (v) => Math.PI * (1 - v / 9), p = (v, r) => `${(160 + r * Math.cos(a(v))).toFixed(1)} ${(160 - r * Math.sin(a(v))).toFixed(1)}`;
  const arc = (x, y, c) => `<path d="M${p(x, 124)}A124 124 0 0 1 ${p(y, 124)}" fill="none" stroke="${c}" stroke-width="22"/>`;
  $('meter').innerHTML = arc(0, 3.6, '#7fe3d0') + arc(3.7, 6.6, '#ffd27f') + arc(6.7, 9, '#e5484d')
    + (k == null ? '' : `<path d="M${p(k, 98)}L${p(Math.max(0, k - .22), 78)}L${p(Math.min(9, k + .22), 78)}Z" fill="#eef3fb"/><text x="160" y="146" text-anchor="middle" fill="#eef3fb" font-size="56" font-weight="800">${k.toFixed(1)}</text>`)
    + '<text x="36" y="190" text-anchor="middle" fill="#a9b7d1" font-size="15">0 calm</text><text x="160" y="176" text-anchor="middle" fill="#a9b7d1" font-size="15">Kp, the storm scale</text><text x="284" y="190" text-anchor="middle" fill="#a9b7d1" font-size="15">9 extreme</text>';
  $('meter').setAttribute('aria-label', k == null ? 'Storm meter, no reading' : `Storm meter: ${k.toFixed(1)} on a scale from 0 to 9`);
}

/* ---------- could you see it? ---------- */
// Auroras follow Earth's magnetic field, so what counts is the distance to the magnetic pole, not the plain latitude.
const magLat = (lat, lon) => { const r = Math.PI / 180, P = 80.8 * r, L = -72.7 * r; return Math.asin(Math.sin(lat * r) * Math.sin(P) + Math.cos(lat * r) * Math.cos(P) * Math.cos(lon * r - L)) / r; };
const EDGE = [66.5, 64.5, 62.4, 60.4, 58.3, 56.3, 54.2, 52.2, 50.1, 48.1];       // NOAA: how far down the aurora reaches at Kp 0 to 9
const edge = (k) => { const i = Math.max(0, Math.min(8, Math.floor(k))); return EDGE[i] + (EDGE[i + 1] - EDGE[i]) * Math.min(1, k - i); };
function see() {
  if (!town || kp == null) { if (kp != null) { $('seeA').textContent = 'Pick your town to find out.'; $('seeW').textContent = ''; } return; }
  const m = magLat(town.lat, town.lon), a = Math.abs(m), L = m < 0 ? 'southern lights' : 'northern lights', where = town.name || town.label || 'your town';
  const top = Math.max(kp, ...rows.filter((r) => r.t > Date.now() - 108e5 && r.t < Date.now() + 648e5).map((r) => r.k)), k = fake ?? top;   // the strongest from now through the next 18 hours
  $('seeH').textContent = `Could you see the ${L}?`; $('oval').src = $('oval').src.replace(/north|south/, m < 0 ? 'south' : 'north');
  $('oval').alt = `NOAA map of the ${m < 0 ? 'Antarctic' : 'Arctic'}. The glowing ring shows where auroras are likely now`;
  const need = EDGE.findIndex((e) => a >= e - 5);
  if (a >= edge(k)) { $('seeA').textContent = `Good chance tonight in ${where}.`; $('seeW').textContent = 'Find a dark spot after nightfall, away from city lights, and look up. Clouds can still hide them.'; }
  else if (a >= edge(k) - 5) { $('seeA').textContent = `Maybe, from ${where}.`; $('seeW').textContent = `They would be low in the ${m < 0 ? 'south' : 'north'}. Find a dark, open view that way. A phone camera often sees them before your eyes do.`; }
  else { $('seeA').textContent = `Not tonight in ${where}.`; $('seeW').textContent = need < 0 ? 'You are far from the pole, so only the rarest, strongest storms reach you. Check back when the meter is in the red.' : `The meter would need to reach about ${need}. The most we expect in the next 18 hours is ${k.toFixed(1)}.`; }
}
$('townB').onclick = () => { $('townF').hidden = !$('townF').hidden; if (!$('townF').hidden) $('city').focus(); };
let ct; $('city').oninput = () => { clearTimeout(ct); ct = setTimeout(async () => {
  const q = $('city').value.trim(); if (q.length < 2) return;
  const r = await get('https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&format=json&name=' + encodeURIComponent(q)).catch(() => null);
  $('res').textContent = r ? (r.results || []).length ? '' : 'No match yet. Try just the town name.' : 'The town search is not answering. Try again in a moment.';
  for (const g of r?.results || []) { const b = document.createElement('button'), label = [g.name, g.country_code === 'US' ? g.admin1 : g.country].filter(Boolean).join(', '); b.textContent = label;
    b.onclick = () => { town = { name: g.name, label, lat: g.latitude, lon: g.longitude }; store.set('ons_town', town); $('townF').hidden = true; $('res').textContent = ''; $('city').value = ''; see(); }; $('res').append(b); }
}, 350); };

/* ---------- live data ---------- */
async function storm() {
  try {
    const f = (await get(N + 'products/noaa-planetary-k-index-forecast.json')).map((r) => Array.isArray(r) ? { t: utc(r[0]), k: parseFloat(r[1]), o: r[2] } : { t: utc(r.time_tag), k: parseFloat(r.kp), o: r.observed }).filter((r) => isFinite(r.k) && isFinite(r.t));
    const seen = (await get(N + 'products/noaa-planetary-k-index.json')).map((r) => Array.isArray(r) ? { t: utc(r[0]), k: parseFloat(r[1]) } : { t: utc(r.time_tag), k: parseFloat(r.Kp ?? r.kp) }).filter((r) => isFinite(r.k) && isFinite(r.t));
    const last = seen[seen.length - 1]; if (!last || Date.now() - last.t > 12 * 36e5) throw new Error('old');
    rows = f; kp = fake ?? last.k;
    const [c, name, g] = level(kp), [head, why] = SAY[name];
    $('verdict').className = c; $('verdict').textContent = head + '.'; $('why').textContent = why; meter(kp);
    $('age').textContent = `NOAA's newest reading, for the three hours from ${new Date(last.t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} your time.`;
    num('Storm level (Kp)', kp.toFixed(1)); num('NOAA storm scale', g ? `G${g}` : 'None'); num('Highest Kp, last 24 h', Math.max(...seen.slice(-8).map((r) => r.k)).toFixed(1));
    const D = new Map(); for (const r of f) if (r.t + 108e5 > Date.now()) { const d = new Date(Math.max(r.t, Date.now())).toDateString(); D.set(d, Math.max(D.get(d) ?? 0, r.k)); }
    const L = [...D].slice(0, 3);
    if (L.length) $('days').innerHTML = L.map(([d, k], i) => { const [cl, nm] = level(k); return `<li><h3>${i ? new Date(d).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) : 'Rest of today'}</h3><b class="${cl}">${nm}</b><span>Up to ${k.toFixed(1)} on the storm scale</span></li>`; }).join('');
    else $('next').hidden = true;
    see();
  } catch { if (kp == null) { meter(null); $('verdict').textContent = "The storm reading isn't loading right now."; $('seeA').textContent = "Tonight's forecast isn't loading. Try again in a few minutes."; $('next').hidden = true; } }
}
async function wind() {
  try {
    const [p, m] = await Promise.all([get(N + 'json/rtsw/rtsw_wind_1m.json'), get(N + 'json/rtsw/rtsw_mag_1m.json').catch(() => [])]);
    const newest = (a, k) => { const v = a.filter((x) => x[k] != null).sort((x, y) => utc(y.time_tag) - utc(x.time_tag)); return v.find((x) => x.active && utc(v[0].time_tag) - utc(x.time_tag) < 36e5) || v[0]; };
    const w = newest(p, 'proton_speed'), b = newest(m, 'bz_gsm'); if (!w || Date.now() - utc(w.time_tag) > 3 * 36e5) throw new Error('old');
    const s = +w.proton_speed, mph = Math.round(s * 2236.936 / 1e4) * 1e4;
    $('wind').innerHTML = `${mph.toLocaleString('en-US')} miles per hour<small>${s < 450 ? "That's normal for the solar wind." : s < 600 ? "That's faster than usual." : "That's very fast."}</small>`;
    num('Solar wind speed', `${Math.round(s)} km/s`); if (w.proton_density != null) num('Solar wind density', `${(+w.proton_density).toFixed(1)} per cm³`);
    if (b) { num('Magnetic field, Bz', `${(+b.bz_gsm).toFixed(1)} nT`); if (b.bt != null) num('Magnetic field, total', `${(+b.bt).toFixed(1)} nT`); }
  } catch { $('wind').textContent = 'No reading right now'; }
}
async function flares() {
  try {
    const all = await get(N + 'json/goes/primary/xray-flares-7-day.json'); if (!Array.isArray(all)) throw new Error('shape');
    const F = all.filter((f) => f.max_class && Date.now() - utc(f.max_time) < 864e5).sort((a, b) => (b.max_xrlong || 0) - (a.max_xrlong || 0)), f = F[0];
    const T = { A: 'Tiny', B: 'Tiny', C: 'Small', M: 'Medium', X: 'Large' }, W = { A: 'Too weak to notice on Earth.', B: 'Too weak to notice on Earth.', C: 'Common, and few people on Earth would notice.', M: 'Can cause short radio trouble on the sunny side of Earth.', X: 'The strongest kind. Can cause radio blackouts on the sunny side of Earth.' };
    if (f) { const k = f.max_class[0]; $('flare').innerHTML = `${T[k] || 'Flare'} (class <span id="fc"></span>)<small>${W[k] || ''}</small>`; $('fc').textContent = f.max_class; } else $('flare').textContent = 'None';
    num('Flares, last 24 h', String(F.length)); if (f) num('Biggest flare', f.max_class);
  } catch { $('flare').textContent = 'No reading right now'; }
}
for (const [id, t] of [['oval', 'map'], ['sunI', 'picture']]) $(id).onerror = () => { const p = $(id).parentNode; p.hidden = true; p.nextElementSibling.textContent = `The ${t} isn't loading right now.`; };
function refresh() { storm(); wind(); flares(); }
meter(null); refresh();
setInterval(() => { if (document.hidden) return; refresh(); for (const i of ['oval', 'sunI']) $(i).src = $(i).src.split('?')[0] + '?t=' + Math.floor(Date.now() / 6e5); }, 6e5);
// the same rough guess of the town as the home page, until the visitor picks one
if (!town) get('https://ons-play.round-surf-f7de.workers.dev/api/hello').then((h) => { if (!town && h.city && h.lat != null) { town = { name: h.city, lat: h.lat, lon: h.lon }; } see(); }).catch(() => see());
const nav = document.querySelector('.bar nav'), cur = nav?.querySelector('[aria-current]'); if (cur) nav.scrollLeft = cur.offsetLeft - nav.offsetLeft - 40;
})();
