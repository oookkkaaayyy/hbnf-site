# Continuation: usage automation (all projects, Claude and ChatGPT)
Updated: 2026-12-21 17:30 PT

## State
Goal (Andrew): minimum usage on both platforms, no recurring AI, no manual steps for him, any chat can resume. Andrew approved the ChatGPT-side changes and the daily Mac job 2026-12-21 16:48 PT.
- LIVE, tested: `scripts/ship.mjs`; `Automerge: yes` (#1050 merged with no AI turn); self-fitting packs.
- LIVE, tested on the Mac: job with fallback (bridge #394, attempt 2 won); daily 04:20 state compaction, first run ok (bridge #395).
- LIVE: short CHAT_BOOT.md and MAC_JOBS.md (bridge PR #392); BUILD_STATE.json 94 KB to 7 KB, full records in state/.
- LIVE, setting read back, refusal not tested: ruleset 30172094 on hbnf-site main, no bypass. Emergency: GitHub Settings, Rules, disable, then re-enable.
- Correction: before the ruleset a red check did not block merges; test PR #1049 merged that way and was reverted in #1051.
- good-work-cloudflare main at 859a0fa; its AGENTS.md pointer is live only if it names ship.mjs.
- LIVE: hbnf-mac-bridge MAC_JOBS.md lists 3 reusable scripts (scripts/lib/drive_fetch.sh, task_preflight.sh, video_metadata.sh), from grouping 361 tasks/ scripts by keyword (relay 123, throw 56, recovery 27, preflight 22, techdisc 20, drive 14).
- PARTIAL, see handoffs/: one superseded OWNER_RULES.md section archived. ctx.mjs is self-fitting (FIT loop, scripts/ctx.mjs ~L81): freeing owner_rules budget just reduces LEDGER/DECISIONS clipping, not pack size. Real shrink needs hbnf LEDGER history archived first, then max_pack_chars lowered. Full detail: handoffs/USAGE_AUTOMATION_PACK_SHRINK.md.

## Artifacts
- hbnf-site: scripts/ship.mjs, scripts/ctx.mjs, PROJECT_MEMORY/OWNER_RULES_ARCHIVE_20261221.md
- hbnf-mac-bridge: scripts/mac.mjs, scripts/lib/{drive_fetch,task_preflight,video_metadata}.sh

## Open
- Not yet observed: a fresh ChatGPT chat starting from the short boot, and the first natural 04:20 run.
- ChatGPT custom instructions need one paste by Andrew (given 2026-12-21).

## Constraints
- Private repos on the free plan have no branch protection.
- ctx.mjs always expands toward max_pack_chars; cutting source text alone won't shrink a pack unless max_pack_chars drops too.

## Next step
None to build; not a work item. Chats start with no prompt from Andrew (START_HERE 1a, CHAT_BOOT); never design one that needs it. Daily 04:20 Mac job also enforces startup file limits, moving overflow whole to docs/ (bridge #400). Good Work context shortened by its generator. After Dec 28 compare `mac.mjs stats 7` with 372 receipts, 46 not successful.
