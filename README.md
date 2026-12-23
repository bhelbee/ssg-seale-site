# SSG Seale site

Shelby's personal site: shareable resource lists (board prep, cyber), daily puzzles, and SSG Seale the mascot.

Plain HTML, CSS and JavaScript. No build step, no database, no logins.

## Pages

| Path | What it is |
| --- | --- |
| `/` | Home: SSG Seale, what the site is, links to everything |
| `/board/` | Board prep resource list (printable, has a QR code) |
| `/cyber/` | Getting into cyber resource list (printable, has a QR code) |
| `/about/` | About the site |
| `/play/bridge/` | Bridge, the daily word puzzle |
| `/play/decoded/` | Decoded, the daily cryptogram |
| `/play/hotseat/` | Hot Seat, timed board questions |
| `/play/crossword/` | Crossword, a small, medium and large every day |
| `/play/tailspin/` | Tailspin, chain trivia |
| `/play/iceslide/` | Ice Slide, the seal and fish puzzle |
| `/play/tenfold/` | Tenfold, the make-ten number puzzle |

## Hosting

Live at https://ssgseale.com, served by GitHub Pages straight from the `main` branch (no build step).
`CNAME` holds the domain. `404.html` is the not-found page. `_headers` holds security headers for hosts that support it (Cloudflare Pages, Netlify); GitHub Pages ignores it.

## Common updates

- **Add or change a resource:** edit `board/index.html` or `cyber/index.html`. The pages are generated from `tools/build.py`; edit there and run `python3 tools/build.py .` to keep them in sync.
- **Daily puzzles:** each game has a dated `schedule.js` (that day's puzzles) and a fallback bank. A weekly scheduled task appends the next week of dates every Sunday. Only add future dates; never edit today or past days. Run `node tools/check-puzzles.js` before publishing.
- **Bridge bank:** fallback rows live in `play/bridge/bridges.js`; dated puzzles in `play/bridge/schedule.js`.
- **Tailspin and Crossword:** add lines to `tools/words/trivia.txt` and `tools/words/crossword.txt`, then run `node tools/make-puzzles.js --days 14`. It only adds missing future dates.
- **Ice Slide and Tenfold:** nothing to refill. Each day's board is made in the browser from the date, and can always be solved. Don't change the board-making code without expecting today's board to change.
- **QR codes:** already made for ssgseale.com. If the domain changes, run `python3 tools/make-qr.py newdomain.com`.
