# Continuation: usage automation (all projects, Claude and ChatGPT)
Updated: 2026-12-21 17:40 PT

## State
Goal (Andrew): minimum usage on both platforms, no recurring AI, no manual steps for him, any chat can resume. Andrew approved the ChatGPT-side changes and the daily Mac job 2026-12-21 16:48 PT.
- LIVE, tested: `scripts/ship.mjs`; `Automerge: yes` (#1050 merged with no AI turn); self-fitting packs.
- LIVE, tested on the Mac: job with fallback (bridge #394, attempt 2 won); daily 04:20 state compaction, first run ok (bridge #395).
- LIVE: short CHAT_BOOT.md and MAC_JOBS.md (bridge PR #392); BUILD_STATE.json 94 KB to 7 KB, full records in state/.
- LIVE, setting read back, refusal not tested: ruleset 30172094 on hbnf-site main, no bypass. Emergency: GitHub Settings, Rules, disable, then re-enable.
- Correction: before the ruleset a red check did not block merges; test PR #1049 merged that way and was reverted in #1051.
- good-work-cloudflare main at 859a0fa; its AGENTS.md pointer is live only if it names ship.mjs.
- LIVE: hbnf-mac-bridge MAC_JOBS.md lists 3 reusable scripts (scripts/lib/drive_fetch.sh, task_preflight.sh, video_metadata.sh), from grouping 361 tasks/ scripts by keyword (relay 123, throw 56, recovery 27, preflight 22, techdisc 20, drive 14).
- PARTIAL: removed one confirmed-superseded OWNER_RULES.md section (old GitHub Actions ban, superseded 2026-12-15), archived to OWNER_RULES_ARCHIVE_20261221.md. ctx.mjs verify clean. Net pack size barely moved (hbnf 20771 to 20975 chars) because ctx.mjs's FIT loop (scripts/ctx.mjs ~line 81) always fills back up toward max_pack_chars by clipping LEDGER/DECISIONS less, not more: freeing owner_rules budget does not shrink the pack, it just reduces truncation elsewhere. Confirmed by trying max_pack_chars 18000: hbnf's fixed-size sections (BOOT+owner_rules+permissions+continuation, no FIT reduction applies to owner_rules) already total ~14.5 KB, so hbnf would need real LEDGER section "1. HBNF" archiving (old PR/version-ID history superseded by newer entries) before a lower cap is safe; reverted to 21000, verify clean.

## Artifacts
- hbnf-site: scripts/ship.mjs, scripts/ctx.mjs, .github/workflows/memory-check.yml, PROJECT_MEMORY/OWNER_RULES_ARCHIVE_20261221.md
- hbnf-mac-bridge: scripts/mac.mjs, scripts/compact_state.py, scripts/install-compaction.sh (removal steps in its header), docs/CHAT_BOOT_FULL_20261221.md (old text), scripts/lib/{drive_fetch,task_preflight,video_metadata}.sh

## Open
- Not yet observed: a fresh ChatGPT chat starting from the short boot, and the first natural 04:20 run.
- ChatGPT continue-button clicks remain; fewer turns only.
- Real pack-size reduction for hbnf lane: move old LEDGER.md "1. HBNF" entries (superseded Version IDs, old PR detail already in LEDGER_ARCHIVE_* files) to archive, keep only current pointers; then lower common.max_pack_chars in PROJECT_MEMORY/context/lanes.json and re-run `node scripts/ctx.mjs verify`.

## Constraints
- Claude's cloud shell adds a footer to issues, which the Mac rejects. mac.mjs prints the job; submit with the GitHub connector, then `mac.mjs wait`.
- Private repos on the free plan have no branch protection.
- Automerge refuses publishing paths, since an Actions-token merge does not start push workflows.
- ctx.mjs is self-fitting by design: it always expands toward max_pack_chars, so cutting source text alone does not shrink the pack unless the lane's fixed-cost sections (BOOT/owner_rules/permissions) also shrink, or max_pack_chars itself is lowered.

## Next step
- Baseline: 372 Mac receipts Dec 15 to 21, 46 not successful. After a week of normal use compare with `node scripts/mac.mjs stats 7`.
- Archive old hbnf LEDGER history, then lower max_pack_chars (try 16000-18000) and re-verify all 5 lanes.
