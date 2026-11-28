# LANES: parallel chat coordination

Status: ACTIVE. Lane A (HBNF cart open items) is closed.
This file is temporary. It is closed automatically by the last lane to finish (see Closing). The owner does not close it.

## Rules (every chat, every session)

1. Read this file on `main` before any change. Then run `gh pr list` and confirm no open PR from another lane touches files you need.
2. Claim before editing: set your row to `working` and list the files you will touch.
3. Branches are prefixed with the lane letter (`lane-b/...`, `lane-c/...`).
4. One owner per file. Shared files (`scripts/layout_guard/sites.mjs`, `mc_v3/site/family.css`, `mc_v3/site/dash.css`, `mc_v3/deploy_gate.sh`, `data/glow/CONTRACT.md`) change only through a small PR; list the touch in your row.
5. Only lane B writes the `layout-builder` row of `hbnf_studio_state`. Other lanes read it. New keys must be documented in `data/glow/CONTRACT.md` before anyone writes them.
6. Deploys go only through `mc_v3/deploy_gate.sh` from a merged PR. Set the DEPLOY LOCK line to your lane before deploying and clear it after. No direct Opal deploys.
7. Only lane C flashes cart firmware, one flash at a time.
8. Logs: write only your own file, `PROJECT_MEMORY/lanes/<letter>.md`. Do not append to shared logs from a lane. Lane B's log is the owner of `LEDGER.md` summaries.
9. Release: when a lane's last item is merged, set its row to `idle` and log it in its lane file.

## Closing (automatic; the owner takes no action)

A lane is idle when it has no open PR and no unfinished item in its lane file.

When a lane goes idle, it runs the close check:
1. Read this file on `main`.
2. If any other row is not `idle`, stop. The other lane runs the check when it finishes.
3. If every row is `idle` and `gh pr list` shows no open PR from lane B or lane C, open a PR that deletes this file and adds one closing line to its lane log, then merge it.
4. Report to the owner only after the close PR is merged.

## Lanes

| Lane | Chat | Owns (files) | Owns (data) | Status | Open PR |
|---|---|---|---|---|---|
| B | Layout Builder | `local-roots/app/public/hbnf-holes/studio/*`; studio entries in `scripts/layout_guard/sites.mjs` and `studio_regress.mjs` | writes `hbnf_studio_state` row `layout-builder` | idle | local-roots #377 (blocked: Actions billing) |
| C | Mission Control, scorecard maps, matrix screensaver | `dash.js` and Mission Control pages; scorecard map; g102 firmware | reads `layout-builder`; owns its own keys in the data contract | working | lane-c/layout-map |

Shared blocker: the pre-push failure on the hblive viewport-fit issue (glow, skins black-translucent without viewport-fit=cover) blocks pushes for every lane. Owner: lane C.

## DEPLOY LOCK

lane C (mc v98, gate passed 2026-11-27)

## Lane log files

- B: `PROJECT_MEMORY/lanes/B.md`
- C: `PROJECT_MEMORY/lanes/C.md`
