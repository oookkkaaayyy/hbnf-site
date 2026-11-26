# 2026-11-26 Live sync and roadmap (usage window: 25% weekly left, about 4-5 days)

## Done
- mc_v3/site/controls.js and dash.js now byte-identical to the live Opal copies (git blob hashes 0912c86a and c5bb0944 verified). Live copies pulled to local-roots work/live_sync_20261126/.
- Known remaining drift: live /www/mission-control-local/index.html is 62508 bytes vs repo mc_v3/site/index.html 5550 bytes; live also has app.js, styles.css, local-transport.js, owner-http-transport.js, owner-pwa/ not in mc_v3/site. Needs a full snapshot sync (low priority, no behavior risk).
- Opal logger note: Opal has no nohup or setsid; run `sh /tmp/opal_log.sh N </dev/null >/dev/null 2>&1 &` inside the ssh command.

## Blocked on owner
- Spotify extended streaming history export (https://www.spotify.com/account/privacy/) is needed for a real course playlist. Course Mix (13 tracks) stands until then.
- Real UDisc round with the cart for field feedback on rhythm, black or frozen displays.

## Roadmap beyond audio (from BACKLOG, ordered for a low-usage window)
1. OWNER: iPad home-screen shortcut, real-device checks of Mission Control, :9443 cert renewal before 2027-01-24, RSEC key rotation decision.
2. HBNF geometry: 14 outstanding Glo tee coordinates, Hanging by 15 reconcile, hole 2/3 discrepancy; walking and night safety validation before any certification.
3. Cart: eyes-on of half-resolution kernels, Look/Color/Feel UI polish on real devices, P3 real-audio tuning (needs a real round).
4. HBNF: wire hbnf_buy_tag_v1 to an admin caller; durable unsent-draft queue on /glow.
5. D&U: optional controlled photos (#62); stencil gallery quality.
6. LR data (other agent): evidence-gap verification, La Mirada series, event completeness.
7. Business items awaiting owner go: merch shop, chapters, TechDisc net.
8. Weather: LEAD_ONLY census rows need verified sources.
- Policy for this window: no more audio testing or firmware flashes until round feedback exists.
