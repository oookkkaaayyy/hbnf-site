# Pack shrink: closed 2026-12-21
Cause: fixed text (BOOT, owner rules, permissions) is about 70% of the hbnf pack; LEDGER history is only 1,000 to 4,000 characters. Archiving LEDGER lines would not have helped much.
Done: long rules rewritten short and whole (the pack used to cut them at 260 characters); cap lowered to 19,500. Full earlier text: OWNER_RULES_ARCHIVE_20261221_FULL.md.
Characters before and after: hbnf 21009 to 19315, cart 17960 to 16242, lr 18086 to 16138, du 17100 to 15163, gw 13578 to 11643.

Separately: LEDGER.md's "1. HBNF" section also carried stale Rollback Version IDs and PR detail already duplicated in LEDGER_ARCHIVE_20261216.md. Moved to LEDGER_ARCHIVE_20261221.md on top of the above; `ctx.mjs show hbnf | wc -c` now ~18.7K, `ctx.mjs verify` clean for all 5 lanes.
