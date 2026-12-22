# Continuation: autonomous worker (all projects)
Updated: 2026-12-22 (written Dec 21 17:58 PT)

## State
Goal, confirmed by Andrew 2026-12-21 17:57 PT: he states a goal once; the system works until it is finished, using the Mac and free tools for nearly everything and AI only for thinking. He does not click, carry messages, check, remind or re-explain.
Approved: AI may wake itself ONLY when a batch of his work finishes, within a limit he sets. Also approved 17:58 PT: hourly scheduled wake-ups through ChatGPT, as a fallback only. He wants faster and cheaper; the 1-hour minimum is ChatGPT's scheduler, not a limit on a Mac-triggered start. Not approved: scheduled Claude runs, new cost.
Items 1 and 1a are INSTALLED (bridge #408): limits held, works on the T7, results reach Drive. Submit with `mac.mjs plan`. hbnf-mac-bridge worker/WORKER.md. Wake limit accepted: 3 a day. Usage tooling is finished (continue/usage-automation.md); do not extend it.

## Artifacts
- hbnf-mac-bridge: V3 queue (one job, 3600 s maximum, children killed at exit), scripts/mac.mjs, MAC_JOBS.md, TOOLS.md, LaunchAgent pattern in scripts/install-compaction.sh

## Open
1. Batch runner on the Mac: a list of steps, each with command, fallbacks, pass/fail test and time limit. Runs for hours as its own LaunchAgent job, survives sleep, never replays an uncertain step, writes one summary under 2,000 characters. No AI.
1a. Script approver, no AI (Andrew's design; core). AI plans ahead as a decision tree: each step names its next step on pass and on fail, plus a recommended option. The script checks fixed rules, approves the recommendation and runs it. Auto-approve only reversible, in-scope steps with a passing test. Stop for: cost, outside messages, deletion, live releases, hardware, an uncertain result, or two failures.
2. Wake-up: hourly ChatGPT scheduled task, not Claude (Andrew's choice 2026-12-21). Procedure: hbnf-mac-bridge worker/WORKER.md.
4. Contact him only with a result to look at or a decision only he can make.

## Constraints
- Closed: Safari/clipboard relay, automating ChatGPT's interface. (Scheduled ChatGPT wake-ups were reopened by Andrew 2026-12-21.) Auto-started AI keeps normal permission checks; no bypass flags.
- The Mac has little memory; do not require extra apps to stay open.

## Next step
SCOPE (Andrew): shared backend only. Never touch a product (Throw Analysis, sites, cart) here, even as a test; use synthetic plans.
1. LIVE 2026-12-21: hourly ChatGPT task "Mac worker check" ran, wrote its FINISHED comment unattended after synthetic plan wake-test-1. Not yet seen: the check writing a follow-up plan by itself; allowance cost per day. 2. Phrase menu, only if Andrew still wants it.
3. Allowance ran out 2026-12-21, resets 12/26. Scheduled runs can count even when nothing is found (OpenAI help, Dec 2026), so hourly may be too expensive: measure one run against Settings, Usage before resuming.
