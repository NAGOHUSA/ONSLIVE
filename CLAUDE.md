# live.ournightsky.us (GitHub Pages, branch main)

Greg & Sam's drive-in: the home page for the Our Night Sky YouTube channel.
- `/` home page. GENERATED: edit `src/page.html` (markup, CSS) or `src/app.js`, then `python3 src/build.py`, commit, push.
- `/play/` phone page for the stream's QR code. Built from the stream repo (see its CLAUDE.md).
- `/classroom/` Classroom Sky Crew, the page for teachers and homeschool families (hand-written `classroom/index.html`, not generated). `classroom/classroom-data.js` is a copy of the same file in the stream repo (today's sky question): copy it again when it changes there. Class check-ins post to the `ons-play` Worker (`/api/class`, roll call `/api/classes`). Printables in `missions/` are built in the stream repo (`missions/build_classroom.py`).
- `/stickers/` Spot Sam sticker drawing: how to enter, winners, official rules (hand-written; Greg approved the rules 2026-12-19). Do not change the rules for a month that has started. Put each month's three winners in the Winners box.
- `/satellites/` live space station and satellite tracker (hand-written `satellites/index.html` + `satellites.js`, not generated): globe or map, details, and passes over the visitor's town for 7 days. See below.
- `/weather/` Space weather in plain words (hand-written `weather/index.html` + `weather.js`; rebuilt 2026-12-28 because Greg found the old Mission Control dashboard far too busy: keep it simple). Test: `?kp=6`.

## The live player (2026-12-31)
- `live-player.js` (home page and `/classroom/`) loads the main broadcast by its own id from `GET /api/live` on the `ons-play` Worker; the stream server sends that id (`publish_live` in `server/ons-live.py`, stream repo). No answer: YouTube's channel-wide player. Never put `embed/live_stream?channel=` in a page again: on Dec 31 it said "This video is unavailable" while a second broadcast waited as Upcoming.
- Test on localhost: `?api=http://localhost:PORT` with a pretend `/api/live`.

## One menu on every page
Weather, satellites, comets, hunt, classroom, stickers, newyear and app carry the home page's menu bar. `src/build.py` copies it from `src/page.html` between the BAR markers in each page, so change the menu only in `src/page.html` and rebuild. New page: add both pairs of markers and its name to the list in `build.py`. `/play/` has none on purpose (phone page for the stream's QR code).

## Two sites, one brand (Greg, 2026-12-28)
- **www.ournightsky.us (Substack) = devotionals, posts and the podcast. live.ournightsky.us = the stream, games, Shorts and sky tools.** Each menu links to the other: here "Devotionals" and "Podcast" (end of the bar); there "Watch Live" and "Tonight's Sky" (`#tonight`), and the home page cards lead to `/` and `/#shorts`. Never rename those two anchors. Substack's background is this site's `--ground` (0a1224), accent `--teal`: change them together.
- **The name is a picture** (`img/name.png`, white with teal SKY, Greg 2026-12-28): Avallon Caps lettering made in Canva (design DAHfCLs9n5w). Use the picture in the bar, the big title and share pictures; never add the font file here (paid font). Headlines stay in Anton.
- "Photos" left the menu to make room; the section is still on the home page.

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
- Since 2026-12-30 (Greg approved): while `android` is false, the Android button on `/app/` says "Play along on Android" and leads to https://live.ournightsky.us/play, and `/app/?s=qr` sends Android phones there too, because the Google Play page returns 404. Once `android` is true, both go to Google Play as before. The hidden Android button on the home page points at /play until then.
- Screenshots: `img/app/` (from the Play listing art). Test: `?appson=1` on the home page.

## New Year page (2026-12-25)
- `/newyear/` (hand-written): countdown on the visitor's clock, the 38 midnights (same list as `NZ` in `fun/ny.js` of the stream repo), tap for fireworks, and the official Times Square webcast, which its organizers invite websites to embed (credit line stays). It loads only when the visitor presses play. The home page links to it Dec 26 to Jan 1 (`#nyLink`). Test: `?now=2027-01-01T04:59:40Z`. For next year change `Y`, the texts and check the offsets.
- Christmas (garland, Santa hats, Christmas lines) now ends on Dec 25; party hats Dec 26 to Jan 1, same as the stream.

## What's on (2026-12-27)
- Home page section `#schedule`: `src/stream/sched-data.js`, the same schedule as the stream's `sched` screen (edit it in the stream repo, then `python3 src/build.py --sync`). Quiz nights show only when `games-data.js` has questions for that date.
- `data/channel-schedule.json` is the iPhone app's copy: change it together with `sched-data.js`.

## One link for everything (2026-12-28)
- Greg's decision: **live.ournightsky.us is the one link to share.** The live stream and its games come first on the home page; Sky Hunt (comets, asteroids and planets; Greg found two comet items in the menu confusing, so the menu says "Sky Hunt" for the search and "Comets tonight" for comets you can see) is its own section (`#hunt`) and page (`/hunt/`). Don't put comets.ournightsky.us in visitor-facing text; it is only where the "Start hunting" buttons lead.
- `/hunt/` (hand-written `hunt/index.html` + `hunt.js`, not generated): public explanation, examples, possible finds, and the free Google sign-in button. The tools and the full work list ("What to check next") are behind the sign-in on comets.ournightsky.us.
- Examples are files in `hunt/img/`, so the page is complete even when comets.ournightsky.us is down. Live extras come from its `data/public/stream.json` and `planets.json` (written by ONS_SOHOHUNTER).
- An unconfirmed lead never shows its time, position or id here.
- When Greg's Dec 15 comet is confirmed or rejected, update the wording in `hunt/index.html` and `#hunt` in `src/page.html`.
- Google blocks sign-in inside app web views, so `hunt.js` shows a "open in Safari or Chrome" line there.
- Never remove or rename a page address or a `data/` file: the iPhone and Android apps, the stream's QR codes and old video descriptions use them.

## Refresh timer (2026-12-28)
- `.github/workflows/timer.yml` keeps the data on time, because GitHub's own scheduler ran hours late: videos every 30 minutes, app check every 2 hours, comets daily, satellites at most twice a day (CelesTrak). It restarts itself; its cron line revives the chain if it breaks.
- ONS_SOHOHUNTER's timer checks the age of `videos.json`, `comets-now.json`, `sats.json` and the comet brightness notes every hour (`scripts/freshness.py` there) and sends Greg a phone alert when one is stale.

## Greg & Sam Explain (2026-12-29)
- `/lessons/` (hand-written `lessons/index.html` + `lessons.js`) and the home page card `#lesson`: a new 80-second lesson every morning at 7 AM Eastern, for a general audience. Both read `lessons/feed.json` from the stream repo (branch `live-stream`) through raw.githubusercontent.com, so new lessons need no change here. How lessons are made: `lessons/README.md` there.
- A lesson shows from its time and only once it has a YouTube id. Test: `/lessons/?now=2026-12-30T13:00:00Z`.

## Shop (Greg, 2026-12-30: "linked... with products embedded very neatly and nice")
- Home page section `#shop` (eight products, `FRONT` in `src/build.py`) and `/shop/` (all of them, in groups). Names, prices and pictures come from `data/shop.json` and `img/shop/`, made by `scripts/update_shop.py` from ournightsky.printify.me. Each card opens that product there; payment and shipping are Printify's.
- **After Greg adds, removes or reprices anything:** `python3 scripts/update_shop.py --stream <checkout of the stream repo>`, `python3 src/build.py`, commit both repos. The stream needs no page build for it (its `shop/shop.js` is read again every hour).
- The stream's QR code and the YouTube links lead to `/shop/`: never rename it. The markup between the SHOP markers in `shop/index.html` is generated.

## Discord (2026-12-30)
- Permanent invite: https://discord.gg/MkpgCucFbf. Home page section `#discord` sits under the stream. The same invite is in the home page link list and in the footer of every page except `/classroom/`.
- Classroom: do not invite students. Teachers and parents see one Good to know line that the community is ages 13+.
- First watch party (Quadrantids, Sunday January 3, 2027, around 10:25 PM Eastern, Watch Party Stage) shows in `#quadParty` until the end of January 4 Eastern. Test: `?now=2027-01-04T20:00:00Z` shows it, `?now=2027-01-05T12:00:00Z` hides it.
- `data/apps.json` holds the iPhone and Android store flags, not social links, so Discord is not stored there.
- `/play/` is copied from the stream repo. If that copy is refreshed, put the Discord footer line back.
