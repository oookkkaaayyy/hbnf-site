# Pack-shrink detail (moved out of continue/usage-automation.md to stay under its 3000-char cap)

Measured 2026-12-21, before any change:
hbnf 20771, cart 18265, lr 18023, du 17037, gw 13515 (chars, `node scripts/ctx.mjs show <lane> | wc -c`).

After archiving one confirmed-superseded OWNER_RULES.md section (old GitHub Actions deploy ban, superseded 2026-12-15 by the "ban lifted" entry; moved to PROJECT_MEMORY/OWNER_RULES_ARCHIVE_20261221.md, lanes.json updated, `ctx.mjs verify` clean):
hbnf 20975, cart 17926, lr 18052, du 17066, gw 13544.

Net change is small and inconsistent (hbnf went up) because scripts/ctx.mjs's FIT loop (around line 81) always tries to fill the pack back up toward `max_pack_chars` (21000): it only reduces LEDGER/DECISIONS clipping across 5 fixed levels, and never reduces owner_rules (`CFG.common.owner_rule_chars` is constant across all FIT levels). So freeing budget in owner_rules does not shrink the pack; it just makes LEDGER/DECISIONS less truncated.

Tried lowering `max_pack_chars` to 18000 to force a real reduction: `ctx.mjs verify` then failed for hbnf only ("pack is 19040 chars even after automatic clipping"), because hbnf's fixed-cost sections (BOOT block + owner_rules sections for this lane + Permissions + continuation record) already total roughly 14.5 KB before any LEDGER/DECISIONS content is added, leaving too little room at a lower cap. Reverted max_pack_chars to 21000; `ctx.mjs verify` passes again.

## What would actually shrink hbnf's pack
1. LEDGER.md section "1. HBNF" carries old PR/Version-ID detail already duplicated in `LEDGER_ARCHIVE_*.md` files (see the diff in this session: 5+ rollback Version-ID lines, several old PR entries). Move anything superseded by a newer entry in the same section to a new `LEDGER_ARCHIVE_20261221.md`, leaving only the current/live pointer (the existing archive files are exactly this pattern — follow it).
2. Re-run `node scripts/ctx.mjs measure` and `show hbnf | wc -c` to confirm the un-clipped (FIT level 1) size actually drops.
3. Only then lower `PROJECT_MEMORY/context/lanes.json`'s `common.max_pack_chars` (try 18000, then 16000) and run `node scripts/ctx.mjs verify` for all 5 lanes; if any lane fails, that lane's LEDGER section needs the same archiving treatment first.
4. Do not touch `CFG.common.owner_rule_chars`/`ledger_chars`/`decision_chars` lightly — they are shared across lanes; a per-lane fix belongs in LEDGER.md content, not the clip budget.
