# Continue: lr
Updated: 2026-12-15 PT. Authority: LEDGER.md sections 2 and 6-7. Repo oookkkaaayyy/local-roots (public; Cloudflare Pages deploys main automatically).

## State
- Latest release: PR #504 (main 37ab3c1), Stencil dialogs on the shared modal contract. Live `https://localrootsdg.com/` serves `index-E9AR76Et.css`. Layout Builder Quick has Build holes / Enter scores and touch reorder (PRs #498, #499).
- Priority A (workflow and functional defects) is complete for this pass; Priority B cosmetic polish is deferred.

## Artifacts
- Layout Builder `app/public/hbnf-holes/studio/studio.js`; Stats `app/public/hbnf-season/page.js`; shared CSS end of `app/src/skin.css`.
- Event-work requirements: `docs/PRODUCT_SPEC.md`, `docs/DATA_CONTRACT.md`, `docs/SOURCE_RULES.md`, `docs/ACCEPTANCE_TESTS.md`.

## Evidence
- 14 public routes returned 200 on 2026-12-14; scoped D&U guard 54 runs, 0 failures.

## Open
1. Continue expert review by affected surface only.

## Constraints
- Public repo: no secrets or business-private details. Other agents own the event pipeline. No new pages; Cabin and earth palette; iOS 12.
- Layout guard for visible changes: `node scripts/layout_guard/guard.mjs --site lr --base-url https://<branch>.local-roots.pages.dev/` (hbnf-site). Rollback: previous Pages deployment.

## Next step
Take the next substantive item from BACKLOG.md for LR; run `npm run preflight` in local-roots before the PR.
