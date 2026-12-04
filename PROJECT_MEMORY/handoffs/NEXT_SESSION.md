# NEXT SESSION HANDOFF (2026-12-03 15:05, air hockey, putting, lander). The only current entry. Older: NEXT_SESSION_ARCHIVE_20261203.md.
LIVE: hbnf-arcade 09737e0a (b14a7ec, asset v127): adds Air Hockey, Putting, Lunar Lander. Rollback work/hbnf-arcade/worker_prev_b14a7ec.js.
ALSO PENDING with the cart: bash ~/local-roots/work/cart_router_usage.sh (permanent Supabase usage fix, LEDGER 2026-12-03 16:55).
PENDING (owner will do when cart is home; Mac on cart Wi-Fi, cart powered): bash ~/local-roots/work/cart_update_g163.sh (flashes g163, publishes relay and Opal b14a7ec). Rollback fw_g161.bin. Cart now g161, relay and Opal 9920589. Do not run the old g162 script.
Owner skipped all other game ideas.
Guard speed, cleanup and records tasks: done. Do not redo.
Open:
1. Owner grading of the new arcade controls, overhaul and challenges.
2. mc/messages large-text fix goes out with the pending cart update.
3. iPhone push unverified; Cloudflare request count and Supabase memory check; Supabase restriction 12-09; Glow round 12-08.
4. Mac disk 98% full (3.6 to 5 GB free); what remains is personal media and app data.
5. 569 merged GitHub branches: bulk deletion was blocked by the app safety check; do not work around it. Owner may tick "Automatically delete head branches" in repo settings.

## 2026-12-03 18:30 PT
- Pending: cart Wi-Fi scripts (cart_router_usage.sh, cart_update_g163.sh); 12-04 and 12-08 timer checks; 12-06 Supabase log dashboard check; hbnf stored latest version still broken (see ONEOFF_WAKE_20261203.md).

## 2026-12-03 19:30 PT (NEXT TASK)
- Build arcade: visual game guides on selection; star players for quick challenge; Challenge option on game selection. Details at end of ONEOFF_WAKE_20261203.md.
- hbnf stored-copy hazard is fixed (v441 deployed 2026-12-03 19:34 PT, rollback 1fedce2a). Still pending: cart Wi-Fi scripts; 12-04, 12-06, 12-08 checks.

## 2026-12-03 20:00 PT
- Arcade changes built on branch arcade-guides; needs merge, then deploy hbnf-arcade from Mac (build: python3 mc_v3/games/worker.py). Waits on Andrew's go in chat after a permission denial.
- After publishing, cart_update_g163.sh still publishes Mission Control b14a7ec; point it at the new commit.

## 2026-12-03 20:10 PT (current)
- Arcade guides/stars LIVE (72bd968f). Cart copy waits: merge the v128 PR, archive mc_v3 to Mac work/_mc, point cart_update_g163.sh at it. Needs Andrew's go.
