# Live audit of LEDGER OPEN items (2026-11-28 20:10 PT, Chrome, iPhone-width viewport)

Verified live on hbnightflyers.com:
- Profile popups: Stats tab loads (2026 Trophy Race), tapping a player opens the profile card with the X at top right; X closes it. LEDGER item "verify profile popups once Supabase responds" and "Stats-tab tables to be rechecked": DONE.
- Home Round-tab map: the satellite map is live (not the old SVG): Layout link, Expand, My location button, hole chips 1 to 18, hole stats strip. Expand opens a full-screen map with X, zoom buttons, locate button and an All plus per-hole chip row. LEDGER item "HBNF /glow and home Round-tab maps still old SVG" is STALE for the home map. /glow (scoring dashboard) has no map element. Not tested: long-press, geolocation on a real device (owner physical test still open).
- /glow dashboard loads; Dec 1 week active; ace pot $400.
- Supabase HBNF health: cron runs now 0.3 to 3 s (was 24 to 166 s during the 11-26 degradation); all API calls 200. Top DB writer is pg_cron bookkeeping (cron.job_run_details), not cart_device_observed.
- Cart: UV and brightness were on; set to All off at 19:13 PT (brightness 0, UV off, button shows Resume).
Found open:
- hbnightflyers.com/hbnf-cart.html redirects to http://192.168.77.1:8080/ (Opal LAN address). From outside the cart Wi-Fi this does not load. The wanted target is control.hbnightflyers.com. Fix is a Cloudflare redirect rule; earlier attempt was classifier-blocked; needs owner approval (zone ruleset change). /guest/* not checked.
