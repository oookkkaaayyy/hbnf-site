# 2026-11-25 addendum

- Opal memory: nginx worker_processes 1 (backup /root/nginx.conf.pre_w1), dropbear oom_score_adj -900 via /etc/rc.local (backup /root/rc.local.pre_oom). Use /etc/init.d/nginx restart, never reload.
- Supabase arcade_submit now accepts invaders and frogger; pong cap raised 7 to 15 (old cap would have rejected first-to-11 scores). Migration arcade_submit_new_games_20261125.
- Remote firmware path: work/opal_patch/telemetry/push_blob.sh <bin> <name> stages a bin in hbnf_internal.cart_blobs (RPC hbnf_cart_blob_put_v1/get_v1, agent secret); Opal runs `lua /root/hbnf_fw.lua <name> <nchunks> <sha256> flash` (downloads, verifies sha256, posts to Elite 192.168.77.10). Download and sha verified for g87b; the flash step was not run from the Opal. Queue it as a job via hbnf_internal.cart_jobs. Secret kept in work/opal_patch/telemetry/.agent_secret (not in git).
- Cloudflare: route hbnightflyers.com/hbnf-cart* now runs worker hbnf-cart-vpfix (service binding INNER -> hbnf-cart2-private-stage-20261010; strips viewport-fit=cover, status bar black). Rollback: set route 8dfb6cae8169437a91d7866a5043260d script back to hbnf-cart2-private-stage-20261010.
