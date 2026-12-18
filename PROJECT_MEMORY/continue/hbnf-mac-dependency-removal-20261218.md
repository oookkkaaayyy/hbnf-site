# Mac/Opal dependency removal (Andrew-approved 2026-12-18, universal scope)

## Why
`mc_v3/publish.sh` conflated two independent jobs: (1) push to the public
relay (`control.hbnightflyers.com`, pure HTTPS, what actually serves
hbnightflyers.com's Stats/Profile JS) and (2) SSH-sync the same content onto
the cart's Opal router. Only (2) genuinely needs a device on the cart's LAN.
Every stats/profile bug fix was blocked on Andrew's physical Mac+LAN presence
for no real reason tied to (1).

## Phase 1 — shipped 2026-12-18
`.github/workflows/mc-relay-publish.yml`: on every push to `main` touching
`mc_v3/site/**` (excluding `index.html`/`index.pub.html`/`index.relay.html`
and `mc_v3/site/opal/**`), CI runs the exact relay-publish loop from
`publish.sh` (same `build_remote.py` + `curl -X POST .../admin/put` calls)
with no Opal/Mac involved. Covers all of `stats/*.js`, `dash.js`, `cart.js`,
`holemap.js`, etc. — the class of file tonight's fix lived in, and nearly
all day-to-day JS/CSS work.

**One manual one-time step required, cannot be done by Claude:** add a repo
secret `MC_RELAY_KEY` in GitHub (Settings > Secrets and variables > Actions >
New repository secret) with the contents of
`~/local-roots/work/_mc/.rk` on the Mac. This is a credential; entering it
into GitHub's own secret store is something only Andrew should do (it never
becomes readable again once saved, including by Claude). Until this secret
exists, `mc-relay-publish.yml` runs and fails loudly with a clear message
rather than silently no-opping.

Still manual, unchanged: `index.html`/`index.pub.html` (need live RSEC from
the Opal) and the Opal/cart-local rsync — both stay on `mc_v3/publish.sh`
from the Mac, since they touch cart hardware state directly.

## Phase 2 — Opal pull model (designed, not yet built)
Opal is a GL.iNet GL-SFT1200, OpenWrt 18.06/kernel 4.14/MIPS, 86.9MB overlay
(40.7MB free) — too old/small for Tailscale; don't attempt it on live cart
hardware. Confirmed instead: Opal has outbound HTTPS (curl reached
control.hbnightflyers.com) and already runs cron (15-min lua stats snapshot,
guard scripts). Fix: invert push to pull — Opal's cron curl-pulls its files
from the relay instead of Mac SSH-pushing them, mirroring the existing
snapshot pull. Needs: relay-publish the Opal file set too; a pull/verify
script on the Opal's crontab mirroring publish.sh's manifest/checksum/backup
logic; retire SSH-push once proven. Not started — test against live Opal
carefully before changing its production config; don't rush this part.
