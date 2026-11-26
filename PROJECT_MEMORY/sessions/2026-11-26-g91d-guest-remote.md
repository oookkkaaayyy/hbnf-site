# 2026-11-26 g91d guest remote and one-tap owner login

Owner bookmark (works on any network, signs the device in once): http://control.hbnightflyers.com:8080/mission-control-local/index.html#k=<KEY>
The fragment is never sent over http. Cart Wi-Fi: DNS points the name at the Opal, direct page. Elsewhere: Cloudflare 302 to https, the Worker serves a bootstrap page that POSTs the fragment key to /login (sets a 1 year HttpOnly cookie), then reloads. Unauthenticated GETs get that bootstrap page (404 body Not found); API paths return plain 404.

Guest address (no key): http://control.hbnightflyers.com:8080/mission-control-local/guest/index.html. Cart Wi-Fi: Opal direct guest hub with Arcade. Elsewhere: relay guest page (Worker serves /pub/guest.html), Lights and Scores and Join tabs; Play shows a Wi-Fi note because games need the local link.
Guest API: /g/watch and /g/cmd, allowlist matrixBrightness, auxBrightness, motion, audioResponse, vibe, scene, palette, next (no allOff, uv, overlay); rate limit per client IP: 30 non-slider commands and 400 slider commands per minute (429 when exceeded). Public assets under /pub/* (guest.html, gcart.js, controls.js, fit.js, family.css, arcade.css, qr.js). gcart.js is cart.remote.js with /g/ endpoints and no credentials.
Opal guest hub QR step 2 now encodes the guest address above (backup /www/mission-control-local/guest/index.html.pre_g91 on the Opal).

Worker redeploy note: the Hub Durable Object keeps old code while the agent holds a request; /etc/init.d/hbnf-remote stop, wait about 40 s, start (use a background sleep-start so the agent always returns).
Source of truth for the Worker is the deployed script hbnf-cart-remote (mc_v3/remote/worker.js in this repo lags).
