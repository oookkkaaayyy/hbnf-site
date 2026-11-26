# 2026-11-26 g91b direct-first routing

Rule (Andrew): the cart must always use the Opal-direct route when it is reachable; the remote relay is only a fallback.

One address, two checks, both redirect to http://192.168.77.1:8080/mission-control-local/index.html:
1. Worker (hbnf-cart-remote) GET / : compares the viewer public IP (IPv6 first 4 groups) with the IP the Opal agent last connected from (DO route /api/where). Match and agent online => 302 to the direct page. ?remote=1 skips it.
2. Page probe (inline script at the top of the remote index.html): fetch no-cors to https://cart-control.hbnightflyers.com:9443/api/session (public DNS A record 192.168.77.1, valid Let's Encrypt cert, expires 2027-01-24), 1.5 s abort; any response => location.replace to the direct page. Not reliable in desktop Chrome (local network access); intended for iPad/iPhone Safari.

Falls back to the relay when neither check passes (off the cart network). The direct page itself is unchanged and is always the fastest route: keep using http://192.168.77.1:8080/mission-control-local/index.html on the cart Wi-Fi.

Caveats: the IP check can miss behind carrier NAT; the :9443 cert needs reissue before 2027-01-24 or the probe silently stops working (IP check still applies).

Note: a Worker deploy does not restart the Durable Object while the Opal agent holds a request; stop the agent for ~30 s (/etc/init.d/hbnf-remote stop; start) to load new Hub code.

worker.js in mc_v3/remote is superseded by the Worker version with /api/where and redirect (source of truth: deployed script hbnf-cart-remote; this PR updates the repo copy).
