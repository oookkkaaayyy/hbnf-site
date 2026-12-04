## 2026-12-04 00:10 PT: arcade guides LIVE
Arcade guide rebuild done and live on arcade.hbnightflyers.com (hbnf-arcade 59089dbe, main 3a98441), awaiting owner grading. Open item: cart copy of Mission Control still 21563ab; republish relay and Opal with mc_v3/publish.sh when no other chat is using the Opal.

# NEXT SESSION HANDOFF (2026-12-03 20:12 PT). The only current entry. Older: NEXT_SESSION_ARCHIVE_20261203.md and git history.

## Owner dashboard (2026-12-03 21:25 PT)
LIVE (local-roots 644faea). Open: (1) first signed-in check of /admin Sites tab (all three views) and record build_ms from public.owner_dash_cache; (2) DONE 23:55: Cloudflare connected and verified; (3) Supabase restriction 12-09; hbnf-oneoff error rate; cron startup timeouts.
LIVE: hbnf-arcade 72bd968f (c17a0e3): game guides, starred opponents, Challenge beside Play. Rollback work/hbnf-arcade/worker_prev_c17a0e3.js. hbnf v441 (5d2dc545), rollback 1fedce2a.
Cart firmware g161; relay and Opal Mission Control 9920589 at last record (a parallel chat is working on the Opal; read its entries and the live Opal before relying on this).

HOLD: do not run cart scripts or write to the Opal until the parallel Opal connectivity chat is done.

Open, in order:
1. After that chat finishes: check whether it changed mc_v3 or Opal files; if so re-point work/cart_update_g163.sh (10 min).
2. Owner, on cart Wi-Fi with cart powered: bash ~/local-roots/work/cart_update_g163.sh (flashes g163, publishes 21563ab; rollback fw_g161.bin) and bash ~/local-roots/work/cart_router_usage.sh. Do not run the g162 script.
3. Owner grading of arcade (guides, stars, Challenge; controls and overhaul). Not tried on a physical phone.
4. Checks: 12-04 timer; 12-06 Supabase log dashboard; 12-08 timer and Glow round; 12-09 Supabase restriction; iPhone push unverified; Cloudflare request count and Supabase memory.
5. Mac disk about 98% full; what remains is personal media and app data.
6. 569 merged GitHub branches: bulk deletion was blocked by a safety check; do not work around. Owner may tick "Automatically delete head branches".

Notes: Owner skipped all other game ideas. The session permission check denies merges Andrew has not named, and denied the run_cleanup.py dry run on 12-03 20:12. Handoff cold-start test not run (no agents spawned, owner rule).

- 2026-12-03 20:20 PT: Opal switch_interval 45; router usage cuts and cart g163 + Mission Control 21563ab installed and verified. Opal short internet drops still open. See ONEOFF_WAKE_20261203.md.

- 2026-12-03 21:10 PT: Opal drops fixed (duplicate IP; new uplink MAC, address .87). Admin dashboard requested for a new chat. See ONEOFF_WAKE_20261203.md.

- 2026-12-03 21:19 PT: Arcade guides rejected as insufficient. Next arcade task: handoffs/TASK_arcade_instructions.md (not started).
