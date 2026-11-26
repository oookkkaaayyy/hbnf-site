# 2026-11-26 g91 remote mission control

Goal: control the cart from any network (iPhone on cellular while the Opal uses the phone hotspot).

Design: the Opal makes only outbound HTTPS. Worker hbnf-cart-remote (Cloudflare, Durable Object Hub, free plan) at https://control.hbnightflyers.com holds the last cart state and a command queue. Opal agent /root/hbnf_remote.lua (procd service hbnf-remote, enabled at boot) long-polls the Worker (25 s idle, 2.5 s while a viewer is open), applies queued patches to the Elite (POST /json/state {v:true,HBNF:patch}) and posts the Elite state back. The web copy of mission control is the Opal site with a remote cart.js (same Cart API, transport = /api/watch long-poll and /api/cmd). Round/leaderboard use Supabase RPCs directly as before.

Access: open https://control.hbnightflyers.com/?k=<KEY> once per device; the Worker sets a 1 year HttpOnly cookie. KEY is a Worker secret (KEY) and is stored on the Opal in /root/hbnf_remote.lua (not in this repo). Without cookie or X-K header every path returns 404.

Security: /api/cmd accepts only keys allOff, matrixBrightness, auxBrightness, motion, audioResponse, vibe, scene, palette, uv, next, overlay; max 4000 bytes.

Name note: cart.hbnightflyers.com is a local DNS alias on the Opal (192.168.77.1) so it cannot be used for the remote host; control.hbnightflyers.com is the remote host and also resolves correctly on the cart Wi-Fi.

Measured: command round trip 0.6 to 1.2 s from the Mac (local is about 0.1 s). Sliders stay immediate on screen.

Update procedure: edit mc_v3/site, rebuild cart.remote.js with mc_v3/remote/build_remote.py, upload each file with POST /admin/put?p=/<file> (header X-K). Rollback: delete the Opal service (/etc/init.d/hbnf-remote disable; stop); local mission control is untouched.

Not verified: iPhone over cellular, long idle (DO eviction recovery relies on the agent re-posting state, by design).
