/* live.ournightsky.us/comets/ : builds the page from data/comets-now.json (made daily by scripts/update_comets.py). */
(function () {
  const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const q = new URLSearchParams(location.search), NOW = q.get('now') ? new Date(q.get('now')) : new Date();
  const day = (s, yr) => new Date(s + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: yr ? 'numeric' : undefined, timeZone: 'UTC' });
  const high = a => a >= 65 ? 'high overhead' : a >= 40 ? 'about halfway up the sky' : a >= 22 ? 'about a third of the way up' : 'low, so you need a clear view';
  const look = (l, who) => l ? `<li><b>${who}:</b> ${l.part === 'night' ? 'late at night' : 'in the ' + l.part}, look ${esc(l.dir)}, ${high(l.alt)} (${l.alt}°), ${esc(l.when)}.</li>` : '';
  const HOW = { eye: 'your own eyes', bino: 'binoculars', scope: 'a backyard telescope', smart: 'a smart telescope or camera' };
  const charts = [];

  function card(c, i) {
    const t = ONS_CHART.today(c, NOW), mag = t[3], nick = c.nick || c.name;
    const trend = c.trend === 'brighter' ? '<span class="tag up">Getting brighter</span>' : c.trend === 'fainter' ? '<span class="tag dn">Fading</span>' : '<span class="tag dn">Holding steady</span>';
    const peri = c.peri ? `<div><b>${day(c.peri, 1)}</b><span>${c.peri_past ? 'was' : 'will be'} closest to the Sun</span></div>` : '';
    const per = c.period_y ? `<div><b>${c.period_y >= 20 ? Math.round(c.period_y) : c.period_y} years</b><span>for one trip around the Sun</span></div>` : `<div><b>Thousands of years</b><span>for one trip around the Sun, or it may never return</span></div>`;
    const none = !c.north ? '<li><b>From the United States:</b> not in a dark sky right now.</li>' : '';
    const noS = !c.south ? '<li><b>From southern skies:</b> too far north to see right now.</li>' : '';
    const img = c.img ? `<figure><img src="img/${esc(c.img.file)}" alt="${esc(c.img.cap)}" loading="lazy"><figcaption>${esc(c.img.cap)}. This is not tonight's view. Credit: ${esc(c.img.credit)}</figcaption></figure>` : '';
    return `<article class="comet" id="c-${esc(c.id)}">
  <div><div class="chart"><canvas role="img" aria-label="Sky map: ${esc(nick)} is in ${esc(c.con)}. North is up."></canvas></div>
    <div class="zoom"><span>Sky map:</span><button data-i="${i}" data-f="90" aria-pressed="false">Wide</button><button data-i="${i}" data-f="50" class="on" aria-pressed="true">Normal</button><button data-i="${i}" data-f="22" aria-pressed="false">Close up</button></div>
    <p class="small" style="margin-top:10px">The gold dots show where it is heading over the next three weeks. The tail on the map points away from the Sun, like the real one.</p>${img}</div>
  <div class="panel"><p class="kick">#${i + 1} brightest · in ${esc(c.con)}</p>
    <h2 class="nm">${esc(nick)}</h2><p class="of">Official name: ${esc(c.name)}</p>
    ${c.hook ? `<p class="hook">${esc(c.hook)}</p>` : ''}
    <p style="margin-top:10px">${trend}<span class="tag">See it with ${HOW[c.how]}</span></p>
    <div class="nums"><div><b>Magnitude ${mag.toFixed(1)}</b><span>${c.predicted ? "NASA/JPL's prediction" : 'what observers expect tonight'}. Smaller number = brighter</span></div>
      <div><b>${Math.round(c.earth_mi).toLocaleString()} million mi</b><span>from Earth (${Math.round(c.earth_km).toLocaleString()} million km) and ${c.closer ? 'getting closer' : 'moving away'}</span></div>
      <div><b>${c.light_min < 90 ? c.light_min.toFixed(c.light_min < 20 ? 1 : 0) + ' minutes' : (c.light_min / 60).toFixed(1) + ' hours'}</b><span>for its light to reach your eyes</span></div>
      ${peri}${per}</div>
    <ul class="look">${look(c.north, 'From most of the United States')}${none}${look(c.south, 'From Australia, New Zealand, South Africa and Chile')}${noS}</ul>
    ${c.facts ? `<ul class="facts">${c.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
    ${c.src ? `<p class="small" style="margin-top:14px;font-size:14px">Brightness: ${esc(c.src)}.</p>` : ''}</div>
</article>`;
  }

  function paint() { charts.forEach(k => ONS_CHART.draw(k.cv, k.c, { fov: k.fov, now: NOW })); }

  ONS_CHART.load(4).then(d => {
    const L = d ? d.comets : [];
    if (!L.length) {
      $('sum').textContent = d ? 'No comet is in reach of a backyard telescope right now. Check back soon: a new one can show up any week.' : 'The comet list is taking a nap. Please try again in a little while.';
      return;
    }
    const best = L[0], up = L.find(c => c.trend === 'brighter'), n = L.length, words = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][n];
    $('sum').textContent = (best.how === 'eye' ? `${best.nick || best.name} is bright enough to see with your own eyes from a dark place!` :
      best.how === 'bino' ? `Grab binoculars: ${best.nick || best.name} is in reach tonight.` :
        best.how === 'scope' ? `No comet is bright enough for eyes or binoculars right now, but ${n === 1 ? 'one is' : n + ' are'} in reach of a telescope.` :
          `No comet is bright enough for your eyes or binoculars right now. ${words} ${n === 1 ? 'is' : 'are'} in reach of a smart telescope like a Seestar.`) +
      (up && up.how !== 'eye' ? ` One to watch: ${up.nick || up.name} is getting brighter every night.` : '');
    $('jump').innerHTML = L.map(c => `<a href="#c-${esc(c.id)}">${esc(c.nick || c.name)}<b>${ONS_CHART.today(c, NOW)[3].toFixed(1)}</b></a>`).join('');
    $('list').innerHTML = L.map(card).join('') + `<p class="small" style="margin-top:22px">Sky positions updated ${day(d.updated.slice(0, 10), 1)}. "When to look" is worked out for the middle of the United States and for 33° south. Use your own clock time: it works in every time zone.</p>`;
    document.querySelectorAll('.comet').forEach((a, i) => charts.push({ cv: a.querySelector('canvas'), c: L[i], fov: 50 }));
    const now = document.querySelector(`#sc [data-k="${best.how}"]`); if (now) now.classList.add('now');
    $('list').addEventListener('click', e => {
      const b = e.target.closest('button[data-f]'); if (!b) return;
      const k = charts[+b.dataset.i]; k.fov = +b.dataset.f;
      b.parentNode.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b) });
      ONS_CHART.draw(k.cv, k.c, { fov: k.fov, now: NOW });
    });
    paint();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(paint);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(paint, 150) });
    if (location.hash) { const el = document.querySelector(location.hash); if (el) el.scrollIntoView() }
  });
})();
