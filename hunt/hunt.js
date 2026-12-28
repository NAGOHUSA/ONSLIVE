// The Comet & Planet Hunt: public page. Examples are files in hunt/img/, so the page is complete even when
// comets.ournightsky.us can't be reached. When it can, its public summary adds the newest pictures and possible finds.
// That summary holds no time, position or id of an unconfirmed lead, so none can show here.
(() => {
const PUB = 'https://comets.ournightsky.us/data/public/';
const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n0 = (v) => Number(v || 0).toLocaleString('en-US');
const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r.json(); };
const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const CAM = { C2: 'SOHO C2', C3: 'SOHO C3', CCOR1: 'CCOR-1', CCOR2: 'CCOR-2' };

// Google refuses sign-in inside app web views (the Our Night Sky app, Instagram, Facebook and others).
const ua = navigator.userAgent;
if (/; wv\)|FBAN|FBAV|Instagram|Line\//.test(ua) || (/iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua))) $('inapp').hidden = false;

/** Play draw functions in a loop, resting on the last one. Paused off screen; still for reduced motion. */
function loop(cv, draws, ms, rest = 3) {
  let i = draws.length - 1, on = false, hold = rest;
  draws[i]();
  if (still || draws.length < 2) return;
  new IntersectionObserver((e) => { on = e[e.length - 1].isIntersecting; }).observe(cv);
  setInterval(() => { if (!on || document.hidden || hold-- > 0) return; hold = 0; i = (i + 1) % draws.length; draws[i](); if (i === draws.length - 1) hold = rest; }, ms);
}

// Example: asteroid 157159, five survey pictures from October 26, 2019
image('img/asteroid.webp').then((im) => {
  const cv = $('ast'), g = cv.getContext('2d'), at = [[16.1, 47.7], [28.6, 52.2], [32.8, 53.5], [91, 69.7], [104.8, 73.8]];
  g.strokeStyle = '#7fe3d0'; g.lineWidth = 1.2;
  loop(cv, at.map(([x, y], i) => () => { g.drawImage(im, i * 123, 0, 121, 121, 0, 0, 121, 121); g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke(); }), 650, 1);
}).catch(() => {});

async function hero(c) {
  const F = (await Promise.all((c.frames || []).map((f) => image(PUB + 'img/' + f.img).then((im) => ({ im, t: f.t }), () => null)))).filter(Boolean);
  if (F.length < 3) return;
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = F[0].im.width; cv.height = F[0].im.height;
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'The newest pictures from a Sun-watching camera, played in a loop');
  $('hero').replaceChildren(cv);
  const day = new Date(F[F.length - 1].t).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
  $('heroC').textContent = `The newest pictures from ${CAM[c.show] || c.show}, ${day}. The disk in the middle blocks the Sun.`;
  loop(cv, F.map((f) => () => g.drawImage(f.im, 0, 0)), 260);
}

async function lead(d) {
  const s = d.strip, im = s && await image(PUB + 'img/' + s.img).catch(() => null);
  if (!im) return;
  const el = document.createElement('div'); el.className = 'find';
  const n = s.n - 1;                                   // the last tile is all pictures added together along the path
  el.innerHTML = `<div><div class="pic"><canvas width="192" height="192" role="img" aria-label="Close-ups that follow a possible comet, then all of them added together"></canvas></div><p class="cap"></p></div>
    <div><h3>Possible ${d.group ? esc(d.group) + ' ' : ''}comet</h3><p><b>Needs checking.</b> Flagged in ${esc(CAM[d.camera] || d.camera)} pictures, ${n0(d.n)} of them. Score ${n0(d.score)} out of 100.</p><p>Is there a dot in the middle?</p></div>`;
  $('list').prepend(el);
  const cv = el.querySelector('canvas'), cap = el.querySelector('.cap'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.strokeStyle = '#7fe3d0'; g.lineWidth = 2;
  loop(cv, Array.from({ length: s.n }, (_, i) => () => {
    g.drawImage(im, i * s.tile, 0, s.tile, s.tile, 0, 0, 192, 192);
    g.beginPath(); for (const [a, b] of [[58, 76], [116, 134]]) { g.moveTo(a, 96); g.lineTo(b, 96); g.moveTo(96, a); g.lineTo(96, b); } g.stroke();
    cap.textContent = i < n ? `Picture ${i + 1} of ${n}` : `All ${n} added together`;
  }), 420, 6);
}

Promise.all(['stream', 'planets'].map((f) => get(`${PUB}${f}.json`).catch(() => null))).then(async ([S, P]) => {
  const c = S?.comets;
  if (c) {
    hero(c);
    for (const d of (c.leads || []).slice().reverse()) await lead(d);
    const r = (S.reports || []).find((x) => x.id === 'report_gh_20261225231618');
    if (r?.status === 'confirmed') $('fS').textContent = 'Confirmed by the Sungrazer Project.';
    else if (r?.endorsed_by?.length) $('fS').textContent = `Reported and backed by ${r.endorsed_by.length} other comet hunters. Waiting for confirmation.`;
  }
  const bits = [c && `${n0(c.checked)} comet detections sorted in the last ${Math.round(c.days || 30)} days, ${n0(c.ruled_out)} ruled out`, P && `${n0(P.totals.stars)} stars searched for planets`].filter(Boolean);
  if (bits.length) $('nums').textContent = bits.join('. ') + '. Exact times and positions are behind the sign-in.';
}).catch(() => {});
})();
