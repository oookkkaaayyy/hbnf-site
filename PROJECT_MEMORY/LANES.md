# LANES: parallel chat coordination

Status: ACTIVE. Lane A (HBNF cart open items) is closed.
Scope: this file lasts only while lanes B and C are active. When both lanes are idle and all their PRs are merged, the owner marks this file CLOSED and it is retired.

## Rules (every chat, every session)

1. Read this file before any change. Then run `gh pr list` and confirm no open PR from another lane touches files you need.
2. Claim before editing: set your row to `working` with the files you will touch.
3. Branches are prefixed with the lane letter (`lane-b/...`, `lane-c/...`).
4. One owner per file. Shared files (`scripts/layout_guard/sites.mjs`, `mc_v3/site/family.css`, `mc_v3/site/dash.css`, `mc_v3/deploy_gate.sh`, `data/glow/CONTRACT.md`) change only through a small PR; list the touch in your row.
5. Only lane B writes the `layout-builder` row of `hbnf_studio_state`. Other lanes read it. New keys must be documented in `data/glow/CONTRACT.md` before anyone writes them.
6. Deploys go only through `mc_v3/deploy_gate.sh` from a merged PR. Set the DEPLOY LOCK line to your lane before deploying and clear it after. No direct Opal deploys.
7. Only lane C flashes cart firmware, one flash at a time.
8. Logs: write your own file `PROJECT_MEMORY/lanes/<letter>.md`. Only the owner of this file updates `LEDGER.md` as a summary. Do not append to shared logs from a lane.
9. Release: when done, merge your PR, set your row to `idle`, and log it in your lane file.

## Lanes

| Lane | Chat | Owns (files) | Owns (data) | Status | Open PR |
|---|---|---|---|---|---|
| B | Layout Builder | `local-roots/app/public/hbnf-holes/studio/*`; studio entries in `scripts/layout_guard/sites.mjs` and `studio_regress.mjs` | writes `hbnf_studio_state` row `layout-builder` | idle | local-roots #377 (blocked: Actions billing) |
| C | Mission Control, scorecard maps, matrix screensaver | `dash.js` and Mission Control pages; scorecard map; g102 firmware | reads `layout-builder`; owns its own keys in the data contract | working | none recorded |

Shared blocker: the pre-push failure on the hblive viewport-fit issue (glow, skins black-translucent without viewport-fit=cover) blocks pushes for every lane. Owner: lane C.

## DEPLOY LOCK

none

## Lane log files

- B: `PROJECT_MEMORY/lanes/B.md`
- C: `PROJECT_MEMORY/lanes/C.md`
