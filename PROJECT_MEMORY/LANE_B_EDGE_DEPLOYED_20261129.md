# Lane B: hbnf-edge deployed, 2026-11-29 03:25 PT

Owner instruction (chat): "I explicitly instruct you to deploy that build in cloudflare."

- hbnf-edge deployment 505293c8-120e-41e0-89b9-174b05f17ee6: version 5a80b63a-1c65-455b-841d-3bb80e8c9894 (number 36) at 100%.
- Rollback: deploy version 7fcd7e2c-de7b-45a1-95a0-783461c4f919 (Cloudflare dashboard > Workers & Pages > hbnf-edge > Deployments, or POST /workers/scripts/hbnf-edge/deployments).
- Verified live: lg-defenses present on /, /glow, /skins, /skills, /random, /admin, /standings, /ace-ledger (HTTP 200). /hbnf-cart.html is redirected to control.hbnightflyers.com and is unchanged.
- Guard against the live site (home, skins, glow, skills, random, admin; ipad-mini-p, iphone-390, desktop-1440): 18 runs, 0 real failures (only the headless-blocked 192.168.77.1 request on home). Before: 275 failures.
- Not tested on live: /standings and /ace-ledger layout (guard paths use .html, 404 live), real devices.
- Supersedes the staged status in LANE_B_EDGE_STAGED_20261129.md.
- Fold into LEDGER, DECISIONS, SESSION_LOG with PENDING_FOLD_LANE_B_20261129.md on the next local push.
