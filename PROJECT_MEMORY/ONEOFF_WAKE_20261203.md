# One-off rounds: started by trigger, no idle polling (2026-12-03)
Worker hbnf-oneoff version f0c44554-15a6-4e26-b951-8deb6cecaca1 (previous f3d6a38f-a5a3-4042-a40a-885cd72594bc). KV hbnf-oneoff-state (1bfa173364ad4a25bcf557bdd7cbaf94, binding STATE).
Supabase migration oneoff_wake_on_start: trigger hbnf_oneoff_wake (after insert, status active) posts to https://hbnf-oneoff.azworker.workers.dev/wake.
Cron every minute reads the KV flag only; checks Supabase when set, plus a backup check at minute 0 and 30. 30 s updates while active.
Tested: /wake returns 200 idle; trigger enqueues one request (rolled back test); idle minutes make 0 Supabase requests. NOT tested: a real UDisc round end to end.
Rollback: deploy f3d6a38f; drop trigger hbnf_oneoff_wake on public.hbnf_oneoff_rounds.

# HAZARD: main worker hbnf
(Superseded, see v441 below) Latest uploaded version was bdcc46b1 (the regressed 11-20 wrangler upload, missing vars) differs from deployed 1fedce2a. Never PUT content, PATCH settings or upload a version on hbnf: any of these builds on bdcc46b1. Cron schedule changes are safe.

## 2026-12-03 evening: hbnf timer limited to Glow days (APPLIED)
- hbnf crons (UTC) now: "* 0-7 * * WED", "* 23 * * TUE", "0 18 * * *". Replaces "* 0-7,23 * * *" + "*/5 8-22 * * *" (rollback). Cron change only; deployed version unchanged (1fedce2a).
- Covers Tuesday round windows every minute (PST and PDT); daily 18:00 UTC run does event discovery and week arming.
- LIMIT: a Glow round moved off Tuesday would not sync until the crons are changed.
- Idle Glow checks drop from about 1,400 log rows/day to a few hundred (estimate).
- Checks scheduled: 12-04 10:20 PT (daily run fired), 12-08 16:12 PT (round sync).

## Step 2 (replace broken latest hbnf version): NOT done
- Exact code of a version is downloadable (GET /workers/workers/{id}/versions/{vid}?include=modules); static files are not.
- live-snapshot/ compared with live 12-03: 39 files, 20 identical, 19 differ, at least 4 live files absent (cart.html, matrix.html, hbnf-live-season.html, hbnf-main-icon-180.png). Do NOT rebuild hbnf from it. The hazard rule stays: never upload to hbnf.

## 2026-12-03 night: stored-copy hazard FIXED (supersedes "Step 2 NOT done")
- hbnf latest uploaded version is now v441 5d2dc545-2c46-42c8-ac4b-7808602f9340, identical to v438. Source: worker/hbnf-v441/. Future uploads that inherit from "latest" start from the good copy.
- DEPLOYED by Andrew 2026-12-03 19:34 PT: 5d2dc545 at 100%. Verified: crons, subdomain, previews and bindings intact; main pages byte-identical to the v438 preview. Rollback 1fedce2a.
- Technique: on a version preview URL, HEAD returns the asset fingerprint as ETag (blake3(base64(file)+ext)[:32]).
- Do not rebuild from live-snapshot/. Never upload anything else to hbnf without comparing its preview first.

## Andrew requests 2026-12-03 ~19:00 PT (arcade, NOT built yet)
- Brief visual guide per game on selection, intuitive, matching site style (example: he does not know how wind works in Putting). Data and short labels, no filler text.
- Star players for quick selection when challenging.
- Challenge available as an option when selecting a game, not only from the challenge screen.

## 2026-12-03 20:20 PT: Opal slow home Wi-Fi connect; router and cart updates run
- Symptom: Opal took about 8 minutes from power to join Frontier3920. Log: repeated early failures (wpa socket not ready, scan miss), each retried after switch_interval 120 s (set in the 11-25 change). Nothing from 12-03 daytime work had touched the Opal.
- Fix: repeater switch_interval 120 -> 45 (backup /root/repeater.config.bak_20261203). Applies at next Opal power-up; NOT yet proven by a boot. Owner turned Lock BSSID off (not the cause: it later connected to that same BSSID).
- Open: short internet drops (gateway unreachable, association kept) seen 20:08-20:13; hbnf_net.log shows 3 to 10 per day since at least 11-23. Cause unknown. Next test: during a drop, check another device on Frontier3920.
- cart_router_usage.sh DONE (idle agent sleep 300; cartbridge and telemetry disabled).
- cart_update_g163.sh DONE: Elite g163 verified, all-off preserved, Mission Control 21563ab published and verified. Rollback fw_g161; Opal www backup work/_mc/opal_backup_pre_21563ab_20261203201632.tgz.

## 2026-12-03 21:10 PT: Opal internet drops FIXED (duplicate IP on Frontier3920)
- Proof: Mac joined directly to Frontier3920 had no failures while the Opal was down; during Opal drops ARP to the gateway still answered; arping -D showed another device (MAC 54:bd:79:b9:e6:8d) holding the Opal's address 192.168.68.56.
- Fix: new Opal uplink MAC 92:83:c4:98:78:9a (repeater.@main.macaddr and wireless.sta.macaddr); new address 192.168.68.87, no duplicate. 498 of 498 gateway checks passed over 8.5 min (before: drops every few minutes).
- Rollback: /root/repeater.config.bak_20261203b and /root/wireless.config.bak_20261203b, then /etc/init.d/repeater restart.
- If drops return: first run `arping -D -I sta1 <Opal address>`.
- Slow startup connect is a separate item (retry now 45 s, unproven until a power-up).
- Tools: nohup, pkill and tcpdump are absent on the Opal. Remote shell without the Mac on HBNF-Cart: insert into hbnf_internal.cart_jobs (agent polls every 5 min when idle).

## Owner request 2026-12-03 (new chat, not this one)
- Owner-only admin dashboard for all sites including LR: usage stats and typical site-admin items. Prompt given to owner.
