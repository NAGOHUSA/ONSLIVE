// Sky Hunt dashboard. Reads the two public summaries that ONS_SOHOHUNTER writes on every scan (scripts/public_summary.py,
// scripts/next_steps.py, pipeline/planets). They hold no time, position or id of an unconfirmed lead, so none can show here.
(() => {
const H = 'https://comets.ournightsky.us/', PUB = H + 'data/public/';
const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n0 = (v) => Number(v || 0).toLocaleString('en-US');
const pl = (n, one, many = one + 's') => `${n0(n)} ${n === 1 ? one : many}`;
const mins = (iso) => (Date.now() - Date.parse(iso)) / 6e4;
const ago = (iso) => { const m = mins(iso); return m < 90 ? `${Math.max(0, Math.round(m))} min ago` : m < 2880 ? `${Math.round(m / 60)} hours ago` : `${Math.round(m / 1440)} days ago`; };
const day = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r.json(); };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const CAM = { C2: 'SOHO C2', C3: 'SOHO C3', CCOR1: 'CCOR-1', CCOR2: 'CCOR-2' };
const PROG = { comets: 'Comets', deepsky: 'Deep sky', planets: 'Planets' };
const LANES = [['you', 'Needs a person', 'Nothing needs a person right now.'], ['auto', 'With the software', 'Nothing is waiting for a second check.'], ['others', 'Waiting on the experts', 'No reports are waiting for an answer.']];
const row = (a, b) => `<li><span>${esc(a)}</span><span>${esc(b)}</span></li>`;
const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const hours = { comets: 9, deepsky: 24, planets: 24 };        // older than this = the scans are running late

/** Play a list of draw functions in a loop; holds on the last one. Paused off screen and for reduced motion. */
function loop(cv, draws, ms) {
  let i = draws.length - 1, on = false;
  draws[i]();
  if (still || draws.length < 2) return;
  new IntersectionObserver((e) => { on = e[e.length - 1].isIntersecting; }).observe(cv);
  let hold = 0;
  setInterval(() => { if (!on || document.hidden || hold-- > 0) return; i = (i + 1) % draws.length; draws[i](); if (i === draws.length - 1) hold = 2; }, ms);
}

function steps(S) {
  const N = S?.next;
  if (!N) { $('next').hidden = true; return; }
  $('lanes').innerHTML = LANES.map(([k, name, none]) => {
    const L = N.steps.filter((s) => s.owner === k);
    return `<div class="lane ${k}"><h3>${name}<b>${n0(N.totals[k])}</b></h3>${L.map((s) => `<div class="step"><small>${PROG[s.program] || ''}</small><h4>${esc(s.title)}</h4><p class="why">${esc(s.why)}</p><p>${esc(s.action)}</p></div>`).join('') || `<div class="step"><p class="why">${none}</p></div>`}${k === 'you' && L.length ? `<p style="margin-top:6px"><a href="${H}detections">Open the full list in Comet Hunter</a></p>` : ''}</div>`;
  }).join('');
}

function headline(S, P) {
  const T = S?.next?.totals, c = S?.comets, d = S?.deepsky;
  const live = S?.next ? T.you - S.next.by_hand : (c?.leads.length || 0) + (d?.uncataloged || 0) + (P?.now.lead || 0);
  const hand = S?.next?.by_hand || 0;
  $('sum').textContent = (live ? `${pl(live, 'new lead needs', 'new leads need')} a person to check.` : 'No new leads from the live scans right now.')
    + (hand ? ` ${pl(hand, 'older find is', 'older finds are')} ready to report.` : '');
  const at = [['comets', c?.at], ['deepsky', d?.at], ['planets', P?.last_scan]].filter((x) => x[1]);
  const late = at.filter(([k, t]) => mins(t) > hours[k] * 60);
  $('age').innerHTML = `Last scans: ${at.map(([k, t]) => `${PROG[k].toLowerCase()} ${ago(t)}`).join(', ')}.${late.length ? ` <span class="late">${late.map(([k]) => PROG[k]).join(' and ')} scans are running late.</span>` : ''}`;
}

function table(S, P) {
  const rows = [], N = S?.next, sum = (p, o) => (N?.steps || []).filter((s) => s.program === p && s.owner === o).reduce((a, s) => a + s.count, 0);
  if (S?.comets) {
    const c = S.comets, wait = sum('comets', 'auto'), you = N ? sum('comets', 'you') - N.by_hand : c.leads.length, known = c.reported + (c.known ?? 0);
    rows.push(['Comets', `Four Sun-watching cameras, last ${Math.round(c.days || 30)} days at most`, c.checked, c.checked - known - wait - you, known, wait, you]);
    if (N?.by_hand) rows.push(['Comets in old pictures', 'Strong finds from the archive search', N.by_hand, 0, 0, 0, N.by_hand]);
  }
  if (S?.deepsky) { const d = S.deepsky, k = d.refound + d.stars; rows.push(['Deep sky', `${pl(d.tiles, 'patch', 'patches')} of sky searched`, k + d.held + d.uncataloged, null, k, d.held, d.uncataloged]); }
  if (P) { const t = P.now, all = P.totals, out = all.double + all.impostor + all.spill, k = t.planet + t.candidate; rows.push(['Planets', `${n0(all.stars)} stars searched`, out + k + t.held + t.lead, out, k, t.held, t.lead]); }
  const L = ['Detections', 'Ruled out', 'Already known', 'Waiting for proof', 'Needs a person'];
  $('tb').innerHTML = rows.map(([n, sub, ...v]) => `<tr><td><b>${n}</b><small>${sub}</small></td>${v.map((x, i) => `<td data-l="${L[i]}" class="${x ? (i === 4 ? 'hot' : '') : 'z'}">${x == null ? 'not kept' : n0(x)}</td>`).join('')}</tr>`).join('');
}

async function comets(c) {
  if (!c) { $('pC').hidden = true; return; }
  $('cams').innerHTML = Object.entries(c.by_camera || {}).map(([k, v]) => row(CAM[k] || k, v.ok && v.last_frame ? `newest picture ${ago(v.last_frame)}` : 'no new pictures')).join('');
  if (c.reasons.length) $('why').textContent = `Most common reasons to rule one out: ${c.reasons.slice(0, 3).map(([w]) => w.replace(/ \(.*\)/, '')).join('; ')}.`;
  const F = (await Promise.all(c.frames.map((f) => image(PUB + 'img/' + f.img).then((im) => ({ im, t: f.t }), () => null)))).filter(Boolean);
  if (!F.length) { $('cv1').parentNode.hidden = true; return; }
  const cv = $('cv1'), g = cv.getContext('2d'); cv.width = F[0].im.width; cv.height = F[0].im.height;
  $('cap1').textContent = `Newest pictures from ${CAM[c.show] || c.show}, ${F[0].t.slice(11, 16)} to ${F[F.length - 1].t.slice(11, 16)} UT on ${day(F[F.length - 1].t)}. The disk in the middle blocks the Sun.`;
  loop(cv, F.map((f) => () => g.drawImage(f.im, 0, 0)), 260);
}

async function deep(d) {
  if (!d) { $('pD').hidden = true; return; }
  $('deep').innerHTML = row('Known asteroids found again', n0(d.refound)) + row('Known stars that change', n0(d.stars)) + row('Unproven spots set aside', n0(d.held));
  const a = d.known.find((k) => k.class === 'KNOWN_SOLAR_SYSTEM_BODY');
  const pic = a && await image(PUB + 'img/' + a.strip.img).catch(() => null);
  if (!pic) { $('cv2').parentNode.hidden = true; return; }
  const s = a.strip, cv = $('cv2'), g = cv.getContext('2d'); cv.width = cv.height = s.cell; g.lineWidth = 1.2; g.strokeStyle = '#7fe3d0';
  $('cap2').textContent = `Asteroid ${a.match.designation}, found by our software and matched to NASA's list. The circle follows it across ${s.n} pictures.`;
  loop(cv, s.cells.map((x, i) => () => {
    g.drawImage(pic, i * (s.cell + s.gap), 0, s.cell, s.cell, 0, 0, s.cell, s.cell);
    if (x.det) { g.beginPath(); g.arc(x.det[0], x.det[1], 9, 0, 7); g.stroke(); }
  }), 650);
}

function planets(P) {
  if (!P) { $('pP').hidden = true; return; }
  $('plan').innerHTML = row('Confirmed planets found again', n0(P.now.planet)) + row('Known candidates found again', n0(P.now.candidate)) + row('Two stars or other impostors', n0(P.totals.double + P.totals.impostor + P.totals.spill));
  const r = (P.refound || []).find((x) => x.class === 'planet' && x.fold?.length > 20);
  if (!r) { $('curve').hidden = true; return; }
  const X = r.fold.map((p) => p[0]), Y = r.fold.map((p) => p[1] / 1e4), lo = Math.min(...Y), hi = Math.max(...Y), W = 360, L = 30, x0 = X[0], x1 = X[X.length - 1];
  const px = (x) => L + (x - x0) / (x1 - x0) * (W - 2 * L), py = (y) => 90 + (hi - y) / (hi - lo) * 190;
  $('curve').innerHTML = `<svg viewBox="0 0 ${W} ${W}" role="img" aria-label="The light of a star dips by ${(-lo).toFixed(1)} percent as the planet passes in front"><text x="${L}" y="44" fill="#eef3fb" font-size="17" font-weight="800">${esc(r.name)}</text><text x="${L}" y="64" fill="#a9b7d1" font-size="14">Starlight, down ${(-lo).toFixed(1)}% at the deepest</text>
    <polyline fill="none" stroke="#7fe3d0" stroke-width="2.5" stroke-linejoin="round" points="${X.map((x, i) => `${px(x).toFixed(1)},${py(Y[i]).toFixed(1)}`).join(' ')}"/>
    <line x1="${L}" x2="${W - L}" y1="308" y2="308" stroke="#2a3d6f"/><text x="${L}" y="330" fill="#a9b7d1" font-size="14">${Math.abs(x0).toFixed(0)} hours before</text><text x="${W - L}" y="330" fill="#a9b7d1" font-size="14" text-anchor="end">${x1.toFixed(0)} hours after</text></svg>`;
  $('cap3').textContent = `A real planet our software found on its own. It passes in front of its star every ${r.period.toFixed(1)} days.`;
}

function filed(R) {
  if (!R?.length) return;
  const st = { submitted: 'Sent in, waiting for an answer', endorsed: 'Endorsed, waiting for confirmation', confirmed: 'Confirmed' };
  $('reps').innerHTML = R.map((r) => `<div class="rep"><img src="${H + esc(r.image)}" width="190" height="190" loading="lazy" alt="Added-up pictures with the possible comet as a faint dot in the middle"><div><h3>${r.status === 'confirmed' ? '' : 'Possible '}${esc(r.group || '')} comet, ${day(r.first)}</h3>
    <p><b style="color:var(--gold)">${esc(st[r.status] || r.status)}.</b> Seen by ${esc(r.camera)} in ${esc(r.frames)} pictures.${r.endorsed_by?.length ? ` Endorsed by ${esc(r.endorsed_by.join(' and '))}.` : ''}</p>
    <p><a href="${esc(r.url)}">Official Sungrazer report</a>${r.track ? ` &nbsp; <a href="${H + esc(r.track)}">See its path</a>` : ''}</p></div></div>`).join('');
  $('filed').hidden = false;
}

async function main(first) {
  const [S, P] = await Promise.all(['stream', 'planets'].map((f) => get(`${PUB}${f}.json`).catch(() => null)));
  if (!S && !P) { if (first) { $('sum').textContent = 'The results could not be loaded. Please try again in a few minutes.'; for (const i of ['next', 'all', 'searches']) $(i).hidden = true; } return; }
  steps(S); headline(S, P); table(S, P);
  if (first) { filed(S?.reports); planets(P); comets(S?.comets); deep(S?.deepsky); }
}
main(true);
setInterval(() => { if (!document.hidden) main(false); }, 6e5);
get('../data/comets-now.json').then((c) => { const n = c.comets.length; if (n) $('lComets').textContent = `${n} in reach of a telescope tonight`; }).catch(() => {});
get('../data/videos.json').then((v) => { if (v.videos[0]) $('lVid').textContent = `Newest: ${v.videos[0].t.split(/[|·]/)[0].trim()}`; }).catch(() => {});
})();
