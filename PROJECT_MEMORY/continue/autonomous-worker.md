# Continuation: autonomous worker (all projects)
Updated: 2026-12-22 (written Dec 21 17:58 PT)

## State
Goal, confirmed by Andrew 2026-12-21 17:57 PT: he states a goal once; the system works until it is finished, using the Mac and free tools for nearly everything and AI only for thinking. He does not click, carry messages, check, remind or re-explain.
Approved: AI may wake itself ONLY when a batch of his work finishes, within a limit he sets. Also approved 17:58 PT: hourly scheduled wake-ups through ChatGPT, as a fallback only. He expects something faster and cheaper; the 1-hour minimum is ChatGPT's scheduler, not a limit on a Mac-triggered start. Not approved: scheduled Claude runs, new cost.
Nothing is built yet. Usage tooling is finished (continue/usage-automation.md); do not extend it.

## Artifacts
- hbnf-mac-bridge: V3 queue (one job, 3600 s maximum, children killed at exit), scripts/mac.mjs, MAC_JOBS.md, TOOLS.md, LaunchAgent pattern in scripts/install-compaction.sh

## Open
1. Batch runner on the Mac: a list of steps, each with command, fallbacks, pass/fail test and time limit. Runs for hours as its own LaunchAgent job, survives sleep, never replays an uncertain step, writes one summary under 2,000 characters. No AI.
1a. Script approver, no AI (Andrew's design, requested for days; core, not optional). AI plans ahead as a decision tree: each step names its next step on pass and on fail, plus a recommended option. The script checks fixed rules, approves the recommendation and runs it. Auto-approve only reversible, in-scope steps with a passing test. Stop for: cost, outside messages, deletion, live releases, hardware, an uncertain result, or two failures.
2. Wake-up only when the tree runs out or the approver stops. Default to ChatGPT Instant if it can be started that way. Verify on his actual plans (Claude Pro, ChatGPT Plus) before building. Candidates: Claude Code on the Mac started by the runner in non-interactive mode; a Claude GitHub event trigger; ChatGPT GitHub event tasks (use the shared Work allowance). Prefer event-driven: the Mac starts the AI seconds after a batch ends, and nothing runs when there is no work. If the hourly fallback is used, its first step is a cheap check that exits when nothing finished. Check current official docs, cost against his allowance and terms.
3. Limit: ask Andrew one plain question, the most wake-ups per day. Until he answers, no automatic wake-up. Enforce the limit in the runner, with a stop file.
4. Contact him only with a result to look at or a decision only he can make.

## Constraints
- Closed: Safari/clipboard relay, automating ChatGPT's interface. (Scheduled ChatGPT wake-ups were reopened by Andrew 2026-12-21.) Auto-started AI keeps normal permission checks; no bypass flags.
- The Mac has little memory; do not require extra apps to stay open.

## Next step
Build and test items 1 and 1a together with one real Throw Analysis batch. Then verify item 2 and give Andrew one recommendation with the limit question.
