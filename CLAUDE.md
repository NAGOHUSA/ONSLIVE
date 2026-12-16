# live.ournightsky.us (GitHub Pages, branch main)

Greg & Sam's drive-in: the home page for the Our Night Sky YouTube channel.
- `/` home page. GENERATED: edit `src/page.html` (markup, CSS) or `src/app.js`, then `python3 src/build.py`, commit, push.
- `/play/` phone page for the stream's QR code. Built from the stream repo (see its CLAUDE.md).
- `/classroom/` Classroom Sky Crew, the page for teachers and homeschool families (hand-written `classroom/index.html`, not generated). `classroom/classroom-data.js` is a copy of the same file in the stream repo (today's sky question): copy it again when it changes there. Class check-ins post to the `ons-play` Worker (`/api/class`, roll call `/api/classes`). Printables in `missions/` are built in the stream repo (`missions/build_classroom.py`).
- `/weather/` Mission Control, the space weather dashboard that used to be the home page.

## Shared with the stream
`src/stream/` holds copies from OurNightSky_IMAGES, branch `live-stream`: characters, lines and `games-data.js` (Sam's visit clock).
When those change there, run `python3 src/build.py --sync <path to that checkout>`. If `games-data.js` is out of date, Sam shows up here at the wrong time.
Games, Spot Sam, the viewer map and sky reports use the `ons-play` Worker, the same API as `/play/`. Photos load from that branch through jsDelivr.

## Video library
`data/videos.json` is refreshed every 30 minutes by `.github/workflows/videos.yml` from YouTube's public feeds (no API key).
Bot commits don't redeploy Pages, so the page also reads the newest copy from raw.githubusercontent.com.
Now and then run `python3 scripts/update_videos.py --full` (needs yt-dlp) to drop deleted videos. Categories: `kind()` in that script.

## Rules
- Never stretch photos. Nothing may cover the YouTube player for long: Sam's visits stay at the screen edges.
- It is the "Sam-ta Tracker" everywhere: Greg asked on 2026-12-15 for the word "Santa" to be replaced with "Sam-ta" on screen (noradsanta.org stays as the official tracker's address). Tracker shows Dec 1 to Dec 25 only.
- Videos never autoplay on load; visitors press play.
- Test: `?sam=trot|peekL|peekR|rocket|duo` (spots don't count), `?now=2026-12-25T02:30:00Z`, `?awake=1`.
