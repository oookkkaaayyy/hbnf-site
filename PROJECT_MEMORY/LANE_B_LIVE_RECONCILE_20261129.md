# Lane B: live vs live-snapshot reconcile, 2026-11-29 PT

Verdict: live-snapshot/ is NOT a faithful copy of production. Deploying it (or any asset set built from it) to worker hbnf is unsafe. No deploy was made.

## Evidence (read-only)
- Cloudflare: hbnf active version 1fedce2a (v438, created 2026-11-18, source api, deployment 2026-11-20). Bindings: ASSETS, SUPABASE_SERVICE_ROLE_KEY (secret), SUPABASE_URL and UDISC_GLOW_* vars. The API gives no asset manifest for a version, so a new asset upload cannot be built to include every existing file. An incomplete manifest drops assets (the 2026-11-20 /glow 503).
- hbnightflyers.com is fronted by worker hbnf-edge (EDITS and CSS injections); several routes go to other workers (cart stage worker, Opal firmware workers, see LIVE_STATE.json).
- Live responses differ from live-snapshot: GET / returns 70,116 bytes with viewport meta lacking viewport-fit=cover; live-snapshot/index.html is 73,344 bytes with viewport-fit=cover. Live has no lg-defenses block. /skins.html, /glow.html, /skills.html, /random.html, /admin.html return 307 to extensionless paths; /live.html returns 404; /cart returns 302 to /hbnf-cart.html (separate worker).
- Therefore the guard (hblive) tested the snapshot, not what visitors receive, and the 0-failure result does not prove production.

## Safe path to ship these fixes
1. Export the live HTML (as served through hbnf-edge) for each public path into a new dir, diff against live-snapshot, and rebase the layout fixes (hblive_defenses.css rules) onto the live HTML.
2. Deliver the CSS as an hbnf-edge injection (code-only change, no asset set), with hbnf-edge-prev rollback copy taken first and verify-live.mjs run after.
3. Re-run the guard with --base-url https://hbnightflyers.com (mocks still apply) to test real output.

## Status
- PR 410 remains merged in live-snapshot/ (repo copy only). Not deployed. Rollback: nothing to roll back.
