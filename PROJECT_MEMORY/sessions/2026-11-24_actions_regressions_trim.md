# 2026-11-24 Actions trim

- course-layout-regressions.yml: removed push trigger (ran again after every merge), added concurrency cancel and 10 min timeout, added data/glow/geometry path.
- Auto log and Live backup are daily and light; Deploy is manual only; Layout guard already trimmed in PR 229.
- Pending: $0 Actions spending limit needs the billing page; Playwright cache; local pre-push guard.
- Rollback: revert this PR.
