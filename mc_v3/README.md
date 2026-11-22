# Mission Control v3 (Cart, Arcade, Guest, Messages)
Deployed to the Opal at /www/mission-control-local/ (site/). Deploy: tar site/, ssh to the Opal, extract; set RSEC in messages.html from the live copy (not stored here). Guest Join tab includes the cart Wi-Fi password (this repo is private; do not copy to public repos).
- cart.js: HTTP polling client (GET /json/state, POST {v:true,HBNF:patch}); identity = /json/info mac. No WebSocket.
- Root cause of the 2026-11-21 failures: (1) pages never ran the old transport's identity check so every control stayed disabled; (2) firmware /hbnf/g sent a duplicate Access-Control-Allow-Origin header, so browsers blocked the Arcade/Guest status poll (game started via no-cors send, pad never appeared). Fixed in firmware g57d.
- tests/: mock.py (mock cart + static server, host-resolver mapped) and Playwright tests (Chromium only; WebKit not available). Run: python3 t_cart2.py etc. from tests/ with site copied to /tmp/mc/site.
