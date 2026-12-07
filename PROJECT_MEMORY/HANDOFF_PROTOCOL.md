# HANDOFF PROTOCOL (mandatory, every client: Claude Code, Claude.ai, Cowork, Codex, ChatGPT)

Purpose: long chats burn usage. Andrew will not start new chats on his own, because he fears losing work. So every chat must detect its own length, do all handoff work itself, prove nothing is lost, and then tell Andrew to start a new chat with a ready prompt. Andrew's only action is to paste the prompt.

## 1. Triggers (any one starts the protocol)
HARD (do it now, finish the current step first, no new large work):
- Chat transcript at or above 3 MB, or 2 or more context compactions ("continued from a previous conversation" summaries).
- Andrew says the chat is long, usage is high, or asks about a new chat.
SOFT (do it at the next checkpoint, before starting any task estimated over 1 hour):
- Transcript at or above 1.5 MB, or 1 compaction, or about 3 hours of wall time, or about 150 tool calls.
- A lane or major item just closed and the next item is a different lane or a long task.
- The chat began as a scheduled or sprint run and Andrew is now interacting.
Claude Code enforcement: `.claude/handoff-check.sh` (UserPromptSubmit and Stop hooks) measures transcript size and compactions and injects HANDOFF REQUIRED; at HARD it blocks ending the turn until the audit is done. Clients without hooks (Claude.ai, Cowork, ChatGPT, Codex) apply the triggers by judgment; when unsure, run the protocol. Exact token usage is not visible to an agent; size and compactions are the proxy.

## 2. Handoff audit (the agent does all of it; Andrew does nothing)
1. Freeze: stop starting new work. Finish or cleanly park the current step.
2. Land everything: no uncommitted files in any worktree or checkout; every branch pushed; list open PRs with state. Merge only what is approved and green under START_HERE's exact-candidate merge gate; list the rest.
3. Rewrite LEDGER.md to current truth; append SESSION_LOG.md and DECISIONS.md only for Andrew's decisions; index new artifacts once.
4. Update WHERE_THINGS_ARE.md or INVENTORY.md (one index only): one row for every artifact this chat created or touched (what, host, absolute path or URL, sha256 for binaries, how to retrieve, rollback id). Mac and cart items included. If a file exists only in a chat or sandbox, copy it to GitHub or the Mac work folder first and log it.
5. Back up: cart and aux config JSON, firmware rollback binary, Opal backup tgz, any Supabase state changed. Record names and hashes in WHERE_THINGS_ARE.md.
6. List live state that is not in git: scheduled tasks and triggers, running agents, cart firmware version and config, Opal MC version, open reminders. Put it in handoffs/NEXT_SESSION.md.
7. Write handoffs/NEXT_SESSION.md (overwrite): ordered open items with time estimates, exact next step for each, decisions pending from Andrew, gotchas learned this chat that are not yet in DECISIONS or INVENTORY, and anything Andrew said that is not yet recorded.
8. Cold-start test (gate): start a fresh agent given ONLY the new-chat prompt and ask it 10 questions that need artifacts from this chat (where is X, what is the live version of Y, what is next). Every answer must be correct and sourced to a file. Any miss means fix the documents and retest. Only then is the handoff ready.
9. Mark ready: `echo <transcript bytes> > ~/.claude/handoff_ready/<session_id>` (Claude Code), and add a SESSION_LOG line "handoff ready".

## 3. What Andrew is told
Reply starts with: `Handoff ready. Start a new chat now.` Then, in this order:
- One sentence why (usage) and one sentence proof (cold-start test passed, N of N questions, commit/PR ids).
- The new-chat prompt in a code block.
- Which client and mode to use for the new chat (Claude Code or Cowork, regular chat), one line.
- "This chat stays readable; I make no further changes here." If Andrew keeps using this chat, run a delta audit (steps 2 to 9 for what changed) and give an updated prompt.
If the audit cannot finish (tool down, Mac offline), say exactly what is missing and what is safe, and still give the prompt for the portion that is verified.

## 4. New-chat prompt template (fill the brackets)
```
You are continuing Andrew's HBNF / Cart / Local Roots / D&U work. First read oookkkaaayyy/hbnf-site PROJECT_MEMORY: START_HERE.md, OWNER_RULES.md, PERMISSIONS.md, handoffs/NEXT_SESSION.md, LEDGER.md (section 0 and the relevant lane), DECISIONS.md (newest 40). Search INVENTORY.md, WHERE_THINGS_ARE.md and archives on demand. Follow START_HERE. Say in your first reply that you read them. Never call anything missing or not done without searching those files and the live systems; never rebuild anything LEDGER marks done. Standing authorizations and bans are in OWNER_RULES. Start with: [first open item from NEXT_SESSION.md]. If you cannot find something, check WHERE_THINGS_ARE.md, then search, before asking Andrew. Apply HANDOFF_PROTOCOL.md to this chat too: when it gets long, do the audit and give me the next prompt.
```

## 5. Rules that prevent "I can't find X"
- Nothing is created without an index entry in WHERE_THINGS_ARE.md or INVENTORY.md in the same session.
- Other agents (Codex, ChatGPT) deliver only through GitHub PRs or issues, never through chat paste; a PR title names the lane. Claude reviews and merges.
- Andrew is never the courier between agents.
- Continuity across Claude and ChatGPT: each bounded unit of work ends with a commit plus a PR or issue comment stating the exact next action, so whichever platform has allowance can resume from that issue or PR without a chat handoff.
- Use the cheapest capable existing path: deterministic scripts for repeatable exact operations; ordinary ChatGPT Instant for bounded research/connector evidence and independent document review; Codex for existing local checkout/integration/test/deploy work when authorized; Claude for complex engineering, architecture and established reviewer/merge authority. Escalate only when a needed tool, scope, factual confidence or acceptance check cannot be satisfied by the cheaper path; two zero-progress approaches per dependency, then park it and advance other safe work. No mode/model is guaranteed cheaper by name alone. Never launch another agent merely to route or review. Transfer only after the prior writer stops and the commit, scope, tests, rollback and exact next action are reconciled.
- Once per bounded unit, add a short metric line to its existing PR/issue checkpoint: mode/model/effort if known, measured elapsed time, acceptance evidence, retries/rework, owner interventions, actual retrieved characters if exposed, and comparable provider allowance before/after only if isolated with no reset. Otherwise record unavailable. GitHub checks report source sizes and history growth automatically; source sizes are not tokens or usage. No separate tracker or scheduled AI measurement.
- Scheduled retrieval audits: PROJECT_MEMORY controls new state and location records; the HBNF_MASTER_INDEX banner of 2026-11-21 explicitly makes its old Part 4 historical. Deduplicate exact Drive IDs and GitHub repo/type/number references before metadata lookups; reopen contents for semantic/identity checks and resolve ambiguous or raw-ID references separately. Do not treat metadata reachability as full audit, repeat accepted historical checks, or revive closed PRs from old task prompts. Preserve current task coverage and owners; no new scheduler. Record current deltas only in the existing authority.
- A new chat never relies on the old chat's memory; if a fact is needed, it is in a file or it is re-derived from live systems.

## 6. Cleanup (every run, before the closing reply)
With the Mac connected: `python3 ~/local-roots/work/run_cleanup.py $HOME` (dry run), then add `--apply` (needs delete permission in the device shell). Delete your own scratch files there and in Drive. Log anything else removed. Never delete firmware .bin files, secrets, rollbacks, uncommitted work or session history.
