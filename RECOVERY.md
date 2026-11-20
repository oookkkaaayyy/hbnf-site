# HBNF recovery and ownership (read first)

## What happened (2026-11-20)
The live worker `hbnf` (version 438, uploaded through the Cloudflare API on 2026-11-18) was never committed to this repo, and its static assets were uploaded outside the repo. This repo's worker/live and pages drifted from it. A push-triggered deploy from the repo replaced live code and dropped assets; live was rolled back to v438. Cloudflare returns only the latest uploaded script, not the deployed version, so v438's code cannot be downloaded again.

## Rules (permanent)
1. Never upload or deploy to the `hbnf` script from this repo or any other source. v438 stays active and Cloudflare keeps it only while it is among the retained versions; every new upload to `hbnf` pushes it toward expiry.
2. All new behavior goes in `edge/` (hbnf-edge) or in separate workers. hbnf-edge calls hbnf through a service binding, so hbnf is never touched.
3. Any change made directly in Cloudflare must be committed here in the same session: source under `edge/`, routing in LIVE_STATE.json.
4. deploy.yml is manual-only and must not target `hbnf`.

## What this repo preserves
- `edge/`: source of hbnf-edge (the only code deployed on top of hbnf).
- `live-snapshot/`: the served pages and static assets captured from production on 2026-11-20 (worker logic is not recoverable from it).
- `LIVE_STATE.json`: routes, domains, and the active hbnf version id.

## Rollback of the edge layer
See edge/DEPLOY.md.

## Real fix still open
Rebuild the hbnf worker source from live-snapshot plus Supabase functions into this repo, test it on a separate worker name, then cut over. Until then hbnf is frozen.

## Automatic backup (added 2026-11-20)
`.github/workflows/live-backup.yml` runs daily (and on manual dispatch) using the repo secret CLOUDFLARE_API_TOKEN. `scripts/snapshot-live.mjs` exports the exact DEPLOYED code, bindings (names, plain values only) and asset config of every worker behind hbnightflyers.com (hbnf, hbnf-edge, cart, firmware workers) plus routes and domains, and force-pushes them to the branch `live-backup` (folder live-backup/, STATE.json). It never touches main, never deploys, and never fails on drift. Use it to rebuild hbnf: copy live-backup/hbnf/<version_id>/index.js into a new worker name, attach assets from live-snapshot/, test, then cut over.
Cloudflare API used: GET /accounts/{id}/workers/workers/{worker_id}/versions/{version_id}?include=modules (this returns the deployed code; the older content endpoints return only the latest upload).

## Update: v438 code recovered
worker/hbnf-v438/ holds the exact deployed code and binding list of live `hbnf` (exported via the backup job). wrangler.jsonc now names this repo's build `hbnf-repo-staging` so an accidental deploy can never overwrite `hbnf`.
