# Opal device scripts (live copies, pulled 2026-11-27)

Source of truth for the Opal router scripts at /root on 192.168.77.1. Pulled after the 2026-11-26/27 Supabase outage fix. Not auto-synced: pull again with scp after any on-device change.

## Root cause of the 2026-11-26/27 outage
Free-tier Nano compute has a burst disk IO budget. hbnf_cartbridge.lua called hbnf_cart_bridge_desired_v1 about once per second, and that function returns the full desired-state jsonb blob. About 87,500 such calls in 24 h exhausted the IO balance to 0%. Once exhausted, every request hit the 90 s gateway timeout (522), including admin SQL. A project restart does NOT refund the IO balance, which is why repeated owner restarts failed: the writers reconnected within seconds and spent it again.

## Fix applied
- New cheap RPC public.hbnf_cart_bridge_rev_v1() returns only the revision integer (migration add_cart_bridge_rev_v1_cheap_change_detection).
- hbnf_cartbridge.lua polls the rev RPC every 10 s and fetches full state only when the revision increases. The dead https://hbnightflyers.com/api/cart-wait long-poll call was removed; the live worker never contained that route, so every bridge pass was paying for a failed request plus a fallback full-state read.
- Status report throttled to at most once per 30 s.
- hbnf_agent.lua poll 6 s to 15 s; hbnf_telemetry.lua poll 10 s to 60 s; hbnf_relay.sh left at 15 s so matrix score updates stay prompt.
- Request budget: about 24,000 calls/day, down from about 100,000. This also protects the 1 GB/month log ingestion quota, which was at 0.909 GB.

## Rollback (on the Opal)
Per-file backups: /root/<name>.pre_throttle_20261127 and /root/hbnf_cartbridge.lua.pre_rev_20261127, plus /root/hbnf_cartbridge.lua.pre_fix_20261127. Restore then `/etc/init.d/<service> restart`.

## Do NOT deploy worker PR 360
The live worker `hbnf` has no /api/cart-wait route. Deploying that PR would add a 2 Hz Supabase long-poll loop and recreate the outage.
