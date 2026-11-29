# Pending fold: Lane B (hblive) entries, 2026-11-29 PT

LEDGER.md, DECISIONS.md and SESSION_LOG.md are 34 to 48 KB, too large for the connector to rewrite. Fold the three blocks below into them on the next local push, then delete this file. Same precedent as MC_V117_OPAL_DEPLOY_20261129.md.

## LEDGER (section 0 and HBNF lane)
- 2026-11-29 | HBNF live-snapshot layout: DONE, ready, NOT DEPLOYED. PR 410 (squash 2abf103) on main. Guard `--site hblive --no-large`: 10 pages, 255 runs, 0 failures, 283 warnings (was 1,277). Rollback: revert 2abf103. Deploy of worker hbnf by owner is the remaining step.
- Open: ios12-css fallbacks (clamp, :has, :is, min, max); eyes-on iPad mini and iPhone 390 review; repo-root *.html not deployed and not audited; MC play, stats, admin, classic, games not re-run separately after the final change (earlier runs clean).

## DECISIONS (append)
2026-11-29 02:23 PT | Lane B | Owner granted blanket access to all folders and apps for the hblive audit; fixes go to live-snapshot/ as ready, not deployed. | Andrew: "Blanket approval. Get it done." and "Fix everything you can that is in your scope."
2026-11-29 03:00 PT | Lane B | iOS 12 clamp, :has, :is, min, max warnings left in place: rewriting responsive sizing is a design change and iOS 12 falls back to the earlier declaration. | agent decision, reversible.
2026-11-29 03:00 PT | Lane B | line-height 1.4 on headings, strong, .round-title, .amt, .big, .brand-title via the shared hblive_defenses.css block, refreshed with apply_defenses.mjs. | PR 410.

## SESSION_LOG (append)
2026-11-29 PT | Lane B hblive audit | Guard run on all 10 served pages, fixed text-tight and inset:0 at shared-CSS level, PR 410 merged (2abf103), lane log PR 412, this fold file. Next: owner deploys worker; fold these entries into LEDGER, DECISIONS, SESSION_LOG locally; optional iOS 12 rewrite and eyes-on review.

## INVENTORY
- scripts/layout_guard/hblive_defenses.css is the source for the lg-defenses block in all 10 live-snapshot pages; reapply with `node scripts/layout_guard/apply_defenses.mjs scripts/layout_guard/hblive_defenses.css live-snapshot/<page>.html`.
- VM guard setup: `npx playwright install chromium-headless-shell`, libxdamage1 extracted to /tmp/debs/x, LD_LIBRARY_PATH set; full guard exceeds 178 s, run per site or page.
