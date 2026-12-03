# Layout guard

Automated gate that makes the "text overlaps a button / content leaves its panel / controls run off the bottom of the screen" failure class impossible to ship. Rule (OWNER_RULES): **no UI change, redesign or UI status claim without a green layout guard run.**

## Run

```
npm run guard:layout            # quick matrix, every site present in this checkout (what CI and deploys run)
npm run guard:layout:full       # adds the Safari-toolbar iPad variants and all Pro sizes
node scripts/layout_guard/guard.mjs --site mc --page dashboard --viewport ipad-mini-l --scenario none --all-shots
node scripts/layout_guard/guard.mjs --list
```
Needs Playwright with Chromium (`npm i --no-save playwright && npx playwright install chromium`, or `NODE_PATH=/path/to/node_modules`). Output: `layout-guard-report/report.md`, `report.json`, `index.html` and annotated screenshots in `shots/` (red box = offender, dashed = the thing it collides with or escapes). Exit code 1 on any failure. Flags: `--site a,b`, `--page substr,substr`, `--viewport a,b`, `--scenario a,b`, `--full`, `--no-large`, `--no-shots`, `--all-shots`, `--out dir`, `--base-url URL` (run against a deployed copy; mocks still apply).

## Speed (2026-12-03)
- Page runs execute side by side, each in its own browser context (default 6 per CPU, max 16; `--parallel N`). A failing run repeats once at low load; a pass on retry is listed as flaky.
- A green whole-site run is cached by content of the site, the guard and the matrix (`.layout-guard-cache.json`). Unchanged input is not rerun, so the deploy gate reuses it. A `--full` pass covers quick: run one, not both. `--no-cache` forces a run.
- While fixing: `--page name` or `--fast` (3 devices, not a green run). Do one full run at the end.
- After editing the guard or checks: `node scripts/layout_guard/selftest.mjs`.
- Measured on 2 cores: arcade 498 s to 282 s; mc --full 745 s to 461 s.

## What fails the run
| check | meaning |
|---|---|
| text-overlap | a text line box intersects a control, or another text line box (30% of the smaller box) |
| text-clipped / content-cut-off | text wider/taller than its own box (spills or is clipped), or hidden entirely by an `overflow:hidden` ancestor. Ellipsis truncation outside controls is a warning (`text-truncated`) |
| escapes-panel | any element extends past the border box of its nearest framed ancestor (card, panel, app frame) by more than 1.5px |
| outside-viewport / horizontal-scroll | element beyond the viewport left/right, or the page scrolls sideways |
| cut-off-bottom / unreachable / covered | in an app shell that cannot scroll, content below the fold; any control that cannot be scrolled fully into view, or whose tap point is covered by another element |
| tap-target | interactive element under 40px in either dimension (inline links inside a sentence are exempt) |
| controls-touching / controls-overlap | two controls less than 4px apart or overlapping (`data-lg-joined` on the container exempts deliberately flush groups) |
| small-text | text under 11px |
| low-contrast | under 4.5:1 (3:1 for large text) where the background is a computable flat colour; disabled controls exempt |
| scroll-needed | (v73) on a page marked `fit: true` in sites.mjs (Mission Control dashboard) at any viewport marked fit (>=700 wide and >=570 high, standard text size), the page or any panel needs scrolling. Data lists marked `data-lg-scroll-ok` (the live leaderboard) may scroll |
| label-wraps / label-broken | (v73) a button, pill, tab or .t label occupies more than one line, or a word of it is split across lines. Card-like buttons with several blocks of text and `data-lg-wrap` are exempt |
| icon-off-centre | (v73) an icon-only or glyph-only button (close X) whose glyph centre is more than 1.5px from the centre of its frame, or a round frame that is not square |
| broken-image | `<img>` that failed to load or has no src |
| console-error / network-failure | console errors, page exceptions, failed or 4xx/5xx requests (requests a scenario deliberately kills are expected) |

Escape hatches, use sparingly and say why in the commit: `data-lg-ignore` (subtree skipped), `data-lg-joined` (flush controls).

## Matrix
- Browser-with-chrome viewports (v73, the case the installed-app sizes missed): `chrome-1440x789`, `chrome-1920x969`, `chrome-1280x720`, `chrome-1366x657`, `chrome-1024x600`, `chrome-1280x720-z125` (125% browser zoom = 1024x576 CSS px), `chrome-1440x789-z125`, `ipad-safari-l` 1024x704, `ipad-safari-p` 768x924, `iphone-safari` 390x664. `*-safari` and `chrome-*` runs are NOT standalone (no `navigator.standalone`), so the installed-app-only 36px status-bar offset (`html.sa`) is absent there, exactly as in a real browser tab.
- Viewports (`viewports.mjs`): iPad mini portrait 744x1133 / landscape 1133x744 (plus Safari-toolbar 744x1010 / 1133x680 in `--full`), iPad Pro 11 (834x1194, 1194x834), iPad Pro 12.9 (1024x1366, 1366x1024), iPhone 390x844 and 360x640, desktop 1440x900. iPad/iPhone runs rewrite `@supports (-webkit-touch-callout:none)` to always-true so iOS-only CSS (the 36px status-bar offset) is exercised.
- Large text: iPad mini both orientations, iPad Pro 11 landscape and iPhone 390 are re-run with the root font size x1.35 (Dynamic Type stand-in).
- Scenarios (`mocks/*.mjs`): the cart API (`192.168.77.10/json/state`, `/json/info`, `/hbnf/g`) and Supabase RPCs are mocked. Mission Control runs `live` (12 players), `few`, `long` (very long names, UDisc error), `none` ("No live round"), `nointernet`, `nocart`. Sheets and tabs are opened as steps (`steps` in `sites.mjs`) so every state is checked, scoped to the open sheet.

## Add a page or site
Add an entry to `sites.mjs`: `{ id, root, mount, handler (mock), pages:[{path,name,scenarios,steps}] }`. Anything not mocked gets a generic stub (1x1 image, empty CSS/JS, `{}` JSON). A new page with no entry is NOT covered: add it in the same change.

## Built in by construction (shared CSS, `mc_v3/site/family.css`)
`.app *{min-width:0}` (flex/grid children can shrink), `overflow-wrap:anywhere` on text containers, wrapping `.bar/.nav/.hd`, app shell `100dvh` (with an `inset:0` fallback) plus `env(safe-area-inset-*)` padding, `.card/.dash/.cc` with `min-height:0` and `overflow:auto` so content scrolls inside its panel instead of escaping, grid rows `minmax(min-content,Nfr)` so a card can never be squeezed below its controls, `--tap:44px` floor on every control class, `auto-fit/minmax(min(Xem,100%),1fr)` rows instead of fixed column counts. Do not add fixed `height:` to anything that contains text.

## Limits (honest)
Chromium only (no WebKit here); fonts fall back from Avenir Next to a wider face, which is conservative. iOS 12 (no flex `gap`, no `min()`/`max()` before 11.1) is covered by the legacy `@supports not (inset:0)` block in `family.css`, not by an emulator. Real-device eyes-on remains the owner's check for taste, not for overlap.

## Other sites
- Local Roots: `node scripts/layout_guard/guard.mjs --site lr [--base-url https://<branch>.local-roots.pages.dev/]` (production by default, GET pass-through, writes swallowed).
- Disc dye preview: `DYE_ROOT=/path/to/hbnf-disc-dye-preview/dist node scripts/layout_guard/guard.mjs --site dye` (findings still open).
- Exemptions: skip links, sr-only and 1px clip elements, Cloudflare Insights beacons.

## Live-site coverage and recurring-pattern checks (added after the visual audit)
- `--site hblive` runs the pages hbnightflyers.com really serves (`live-snapshot/`, missing assets fetched read-only from the live origin). The repo-root `*.html` pages are NOT what is deployed (see LIVE_SYNC_WARNING.md); fixes for live pages go into `live-snapshot/` and stay "ready, not deployed" until the owner deploys the worker.
- MC `stats` also opens the player profile overlay (`profile/hbprofile.js`, mirrored in `mc_v3/site/stats/`).
- Floating overlays (position fixed, sticky, or click-through absolute) are not flagged as overlapping content; instead every control must be reachable at one of four scroll positions without being covered.
- New checks: `text-squeezed` (a column collapsed to min-content: lines of 1-3 characters, usually from `overflow-wrap:anywhere` on an auto-sized grid/flex item; use `break-word` plus `min-width:0`), `empty-track` (warn: list sitting in a sidebar track), `ios12-css` (warn: clamp, :is, :where, :has, aspect-ratio, inset, min()/max() need a plain fallback first).
- Lessons baked into the CSS defenses: never use `overflow-wrap:anywhere` on layout containers; keep a visible sidebar `<dialog open>` from closing on Escape (it left the list squeezed into the 210px sidebar track); give tablet breakpoints an explicit grid slot for every child (an implicit third column overlapped the text).
- Default sites are `mc` and `hblive`. `hbnf` (repo-root pages, not what is deployed) is optional: run `--site hbnf` explicitly. In CI (`CI` or `GUARD_OFFLINE` set) nothing is fetched from the live edge; the live assets are committed in `live-snapshot/` (refresh them from hbnightflyers.com when the worker changes).
