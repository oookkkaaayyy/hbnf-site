# Start on Cart (2026-11-30 PT)
- Owner: wants to skip copy/paste when putting a UDisc round on Mission Control. Approved the iPhone share-menu approach ("I support this approach. Please do it").
- Owner rule (2026-11-30 18:59): the IP-address version of Mission Control is phased out and must not be used. Never link or redirect users to it. Use https://control.hbnightflyers.com/.
- Finding: no supported web lookup of an in-progress casual round (UDisc help: round history is app only). Official Glow rounds already reach the feed without a link.
- Build: mc_v3/site/start.html?link=<url encoded UDisc link> calls hbnf_oneoff_start, then opens https://control.hbnightflyers.com/mission-control-local/index.html. Same active round is not restarted. Non-UDisc links are refused.
- iPhone Shortcut "Start on Cart": share sheet input, URL encode, open http://192.168.77.1/mission-control-local/start.html?link=... (start page only; it forwards to the control address, so no reinstall needed).
- Deploy: new file only (RSEC substituted on the Opal copy). Rollback: delete /www/mission-control-local/start.html.
- Layout guard not run for this page (checked at 320x568 and 430x932 with mocked RPCs).

## Status
- PR #475 deployed to Opal. Live test rounds 14 (not restarted, then ended) and 15 (started, ended). /root/mc_repo_sha not changed.
- Owner added the Shortcut and ran it from UDisc on iPhone: round 16 started (share sheet confirmed). It landed on the IP page with a broken layout (cause not confirmed; likely stale files cached for that origin).
- Fix: start page now forwards to the control address. Served copy matches repo; redirect verified with mocked RPCs; control address returns 200 with valid certificate via the Opal. Round 16 left active. Not yet rerun on the iPhone.
- Open: devices bypassing Opal DNS are still sent by Worker hbnf-cart-remote to http://192.168.77.1:8080/ (observed in Mac Chrome).
