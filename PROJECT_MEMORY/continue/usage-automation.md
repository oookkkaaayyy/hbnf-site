# Continuation: usage automation (all projects, Claude and ChatGPT)
Updated: 2026-12-21 17:00 PT

## State
Goal (Andrew): minimum usage on both platforms, no recurring AI, no manual steps for him, any chat can resume. Andrew approved the ChatGPT-side changes and the daily Mac job 2026-12-21 16:48 PT.
- LIVE, tested: `scripts/ship.mjs`; `Automerge: yes` (#1050 merged with no AI turn); self-fitting packs.
- LIVE, tested on the Mac: job with fallback (bridge #394, attempt 2 won); daily 04:20 state compaction, first run ok (bridge #395).
- LIVE: short CHAT_BOOT.md and MAC_JOBS.md (bridge PR #392); BUILD_STATE.json 94 KB to 7 KB, full records in state/.
- LIVE, setting read back, refusal not tested: ruleset 30172094 on hbnf-site main, no bypass. Emergency: GitHub Settings, Rules, disable, then re-enable.
- Correction: before the ruleset a red check did not block merges; test PR #1049 merged that way and was reverted in #1051.
- good-work-cloudflare main at 859a0fa; its AGENTS.md pointer is live only if it names ship.mjs.

## Artifacts
- hbnf-site: scripts/ship.mjs, scripts/ctx.mjs, .github/workflows/memory-check.yml
- hbnf-mac-bridge: scripts/mac.mjs, scripts/compact_state.py, scripts/install-compaction.sh (removal steps in its header), docs/CHAT_BOOT_FULL_20261221.md (old text)

## Open
- Not yet observed: a fresh ChatGPT chat starting from the short boot, and the first natural 04:20 run.
- ChatGPT continue-button clicks remain; fewer turns only.

## Constraints
- Claude's cloud shell adds a footer to issues, which the Mac rejects. mac.mjs prints the job; submit with the GitHub connector, then `mac.mjs wait`.
- Private repos on the free plan have no branch protection.
- Automerge refuses publishing paths, since an Actions-token merge does not start push workflows.

## Next step
- Baseline: 372 Mac receipts Dec 15 to 21, 46 not successful. After a week of normal use compare with `node scripts/mac.mjs stats 7`.
