# 2026-11-26 g91c DNS-based direct-first

Shared address (bookmark or home screen): http://control.hbnightflyers.com:8080/mission-control-local/index.html

On the cart Wi-Fi the Opal dnsmasq answers control.hbnightflyers.com with 192.168.77.1 (UCI dhcp.@dnsmasq[0].address list entry /control.hbnightflyers.com/192.168.77.1; A only, no AAAA), so the same URL lands on the Opal uhttpd :8080 page and uses the direct Elite route. Needs no internet and no guess about the network.
Elsewhere the name resolves to Cloudflare (proxied, supports http on 8080); Worker hbnf-cart-remote answers any http request with a 302 to https://control.hbnightflyers.com/ (relay copy, key cookie required, see g91).
Layers, in order: DNS (deterministic) then Worker IP match (agent IPs seen in the last 10 minutes) then page probe of https://cart-control.hbnightflyers.com:9443. Existing direct URL http://192.168.77.1:8080/mission-control-local/index.html is unchanged.

Opal agent now connects to https://hbnf-cart-remote.azworker.workers.dev/api/agent (not control.*, which resolves to the Opal on the cart Wi-Fi). Do not point the agent at control.hbnightflyers.com.

Known bypass: devices using iCloud Private Relay, DoH or custom DNS skip the Opal DNS and fall to the IP and probe layers, then the relay.

Rollback: uci del_list dhcp.@dnsmasq[0].address=/control.hbnightflyers.com/192.168.77.1; uci commit dhcp; /etc/init.d/dnsmasq restart. Worker source of truth is the deployed script hbnf-cart-remote (mc_v3/remote/worker.js lags; the deployed version adds the http redirect and a 10 minute agent IP set).
