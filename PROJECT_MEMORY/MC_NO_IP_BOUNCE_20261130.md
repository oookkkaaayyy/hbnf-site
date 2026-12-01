# hbnf-cart-remote: router-address redirect removed (2026-11-30 PT)
- Cause: "/" and guest redirected any client on the cart's public IP to http://192.168.77.1:8080/. The hotspot iPhone shares that IP and cannot reach the router. Owner has phased out the IP address.
- Change: both redirects deleted in the live Worker (content upload only; bindings unchanged). Version a8337398-9c13-4d8a-b54e-3ed957d4e0d9; rollback 180b89ad-4c53-4003-befa-b4157e67b60c.
- mc_v3/remote/worker.js in the repo is older than the live Worker; do not deploy it. Fetch live code before editing.
- Relay content refreshed from the Opal v118 copy (board.js, mapx.js, holedata.js, index.html, index.pub.html, plus holemap.js, holemap.css, dash.js). Previous owner index saved on Mac, secret stripped: ~/local-roots/work/_mc/phone_round_20261130/relay_index_pre.html.
