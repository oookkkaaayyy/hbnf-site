# Lane B 2026-11-29: cart stats page unified with public Stats

Owner approved the Opal edit in chat (2026-11-29 15:30).

- Opal /www/mission-control-local/stats/index.html (799 bytes) now redirects to https://hbnightflyers.com/#stats when the public logo loads within 3.5 s, else to local.html (the previous index.html, byte-identical, 16619 bytes) so the cart still works with no uplink.
- hbnf-edge version d3a1b78d-16e9-43e1-94f8-f8547c3a987f: HOME_JS opens the Stats tab when the URL hash is #stats.
- Verified from the Mac on the cart Wi-Fi: stats/index.html (200) lands on the public Stats tab with 10 of 10 avatars. stats/ without index.html returns 403 (uhttpd, not changed by this edit; links use index.html).
- Backup of the whole Opal stats/ folder: Mac ~/local-roots/work/_mc/opal_stats_backup_20261129/stats. Rollback: copy stats/index.html from that backup over the Opal file and delete local.html.
- mc_v3/site/stats in this repo still holds the old index.html; the Opal now differs (drift_check will flag stats/index.html and local.html).
- SSH to the Opal needs -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa.
