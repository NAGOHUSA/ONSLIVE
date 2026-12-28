# live.ournightsky.us (GitHub Pages, branch main)

Greg & Sam's drive-in: the home page for the Our Night Sky YouTube channel.
- `/` home page. GENERATED: edit `src/page.html` (markup, CSS) or `src/app.js`, then `python3 src/build.py`, commit, push.
- `/play/` phone page for the stream's QR code. Built from the stream repo (see its CLAUDE.md).
- `/classroom/` Classroom Sky Crew, the page for teachers and homeschool families (hand-written `classroom/index.html`, not generated). `classroom/classroom-data.js` is a copy of the same file in the stream repo (today's sky question): copy it again when it changes there. Class check-ins post to the `ons-play` Worker (`/api/class`, roll call `/api/classes`). Printables in `missions/` are built in the stream repo (`missions/build_classroom.py`).
- `/stickers/` Spot Sam sticker drawing: how to enter, winners, official rules (hand-written; Greg approved the rules 2026-12-19). Do not change the rules for a month that has started. Put each month's three winners in the Winners box.
- `/satellites/` live space station and satellite tracker (hand-written `satellites/index.html` + `satellites.js`, not generated): globe or map, details, and passes over the visitor's town for 7 days. See below.
- `/weather/` Mission Control, the space weather dashboard that used to be the home page.

## Shared with the stream
`src/stream/` holds copies from OurNightSky_IMAGES, branch `live-stream`: characters, lines and `games-data.js` (Sam's visit clock).
When those change there, run `python3 src/build.py --sync <path to that checkout>`. If `games-data.js` is out of date, Sam shows up here at the wrong time.
The viewer map shows phone lights (last 24 h, `/api/feed`) plus the stream's own lights from live chat (last 14 days, `/api/spins`, sent by the stream page), one light per place. Games, Spot Sam, the viewer map and sky reports use the `ons-play` Worker, the same API as `/play/`. Photos load from that branch through jsDelivr.

## Video library
`data/videos.json` is refreshed every 30 minutes by `.github/workflows/videos.yml` from YouTube's public feeds (no API key).
Bot commits don't redeploy Pages, so the page also reads the newest copy from raw.githubusercontent.com.
Now and then run `python3 scripts/update_videos.py --full` (needs yt-dlp) to drop deleted videos. Categories: `kind()` in that script.

## Satellite tracker
Orbit data: `data/sats.json`, refreshed twice a day by `.github/workflows/sats.yml` (`scripts/update_sats.py`, no keys). CelesTrak blocks heavy users, so never run it more often; visitors' browsers never call CelesTrak.
The page reads the local copy, then the newest from raw.githubusercontent.com, plus wheretheiss.at for the station. Orbits over 14 days old are refused and that satellite disappears.
`satellites/places.js` is a copy of `sats/places.js` in the stream repo. Passes listed: 10 degrees up or more, Sun 6 degrees down, satellite in sunlight. The town stays in the visitor's browser (`ons_town`).
Test: `?now=2026-12-20T23:00:00Z`, `?sat=hubble`.

## Rules
- Never stretch photos. Nothing may cover the YouTube player for long: Sam's visits stay at the screen edges.
- It is the "Sam-ta Tracker" everywhere: Greg asked on 2026-12-15 for the word "Santa" to be replaced with "Sam-ta" on screen (noradsanta.org stays as the official tracker's address). Tracker shows Dec 1 to Dec 25 only, and its footer line (`#samtaF`) with it (Greg had it taken off 2026-12-25). It comes back by itself next December unless he says otherwise.
- Videos never autoplay on load; visitors press play.
- Test: `?sam=trot|peekL|peekR|rocket|duo` (spots don't count), `?now=2026-12-25T02:30:00Z`, `?awake=1`.

## Comets you can see right now
- `/comets/` (hand-written `comets/index.html` + `comets.js`, not generated): one card per comet with a finder chart, brightness, distance, when and where to look (US and southern skies), kid-level facts and a NASA picture when one exists.
- `data/comets-now.json` is rebuilt every day by `.github/workflows/comets.yml` (`scripts/update_comets.py`, no keys), and also whenever the notes file changes. Positions, distances and the 3-week path: NASA/JPL Horizons. Which comets and how bright: `data/comets-notes.json`, kept by hand from published observer reports (ALPO Comet News each month). JPL's own brightness predictions were 2 to 4 magnitudes off for faint comets and the COBS database is non-commercial only, so neither is used. A comet JPL predicts brighter than magnitude 9 is added by itself, marked `predicted`.
- **Refresh `data/comets-notes.json` at least once a month.** A comet drops off 21 days after its last brightness date, when it is fainter than 13.5, or within 28 degrees of the Sun. Every fact in it must be checked; say where the brightness came from in `src`.
- `comets/skychart.js` (the chart), `comets/stars.js` (stars to magnitude 6.5 and constellation lines from d3-celestial, BSD) and `comets/img/` are shared: the stream repo keeps copies in its own `comets/` folder (copy them over after a change), and comets.ournightsky.us loads the two scripts from this site.
- Pictures: NASA public-domain only, saved in `comets/img/`, shown with the credit line and the words "not tonight's view". No astrophotographers' pictures.
- The old `data/comets.json` (2024 names, from the retired `scripts/update-data.js`) is not used by anything.
- Test: `?now=2026-12-25T00:00:00Z` moves the comets along their paths.

## The Our Night Sky app on both stores (2026-12-20)
- `data/apps.json` `android` flag: `.github/workflows/apps.yml` (every 2 h, `scripts/check_apps.py`) switches it on once Google Play shows com.nagohcreative.ournightsky. It only ever switches on; set it back by hand if the app is pulled.
- Everything waits for it, read from raw.githubusercontent.com (bot commits do not redeploy Pages): the home page section `#getapp` and the link-list item (`src/app.js`), the Android button and QR on `/app/` (hand-written `app/index.html`, how it works + screenshots), and the stream's `apps` scene.
- `/app/?s=qr` (the stream's rotating QR card) sends iPhones to the App Store and Android phones to Google Play.
- Screenshots: `img/app/` (from the Play listing art). Test: `?appson=1` on the home page.

## New Year page (2026-12-25)
- `/newyear/` (hand-written): countdown on the visitor's clock, the 38 midnights (same list as `NZ` in `fun/ny.js` of the stream repo), tap for fireworks, and the official Times Square webcast, which its organizers invite websites to embed (credit line stays). It loads only when the visitor presses play. The home page links to it Dec 26 to Jan 1 (`#nyLink`). Test: `?now=2027-01-01T04:59:40Z`. For next year change `Y`, the texts and check the offsets.
- Christmas (garland, Santa hats, Christmas lines) now ends on Dec 25; party hats Dec 26 to Jan 1, same as the stream.

## What's on (2026-12-27)
- Home page section `#schedule`: `src/stream/sched-data.js`, the same schedule as the stream's `sched` screen (edit it in the stream repo, then `python3 src/build.py --sync`). Quiz nights show only when `games-data.js` has questions for that date.
- `data/channel-schedule.json` is the iPhone app's copy: change it together with `sched-data.js`.

## Sky Hunt dashboard (2026-12-28)
- `/hunt/` (hand-written `hunt/index.html` + `hunt.js`, not generated): the public front page for comets.ournightsky.us. What to check next, every detection sorted, the three searches with live pictures, reports filed, and links to the rest of Our Night Sky.
- Nothing is stored here. It reads `data/public/stream.json` and `data/public/planets.json` from comets.ournightsky.us, written on every scan by `scripts/public_summary.py` and `scripts/next_steps.py` in ONS_SOHOHUNTER. Wording of the work list is edited there; hand-found work is in its `config/open_items.json`.
- An unconfirmed lead never shows its time, position or id here. Details are behind the free sign-in.
