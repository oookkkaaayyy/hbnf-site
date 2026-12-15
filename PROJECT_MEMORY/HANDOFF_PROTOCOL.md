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
2. Land everything: no uncommitted files in any worktree or checkout; every branch pushed; list open PRs with state. Merge what is approved and green; list the rest.
3. Rewrite LEDGER.md to current truth; append DECISIONS.md and SESSION_LOG.md; update INVENTORY.md.
4. Update WHERE_THINGS_ARE.md: one row for every artifact this chat created or touched (what, host, absolute path or URL, sha256 for binaries, how to retrieve, rollback id). Mac and cart items included. If a file exists only in a chat or sandbox, copy it to GitHub or the Mac work folder first and log it.
5. Back up: cart and aux config JSON, firmware rollback binary, Opal backup tgz, any Supabase state changed. Record names and hashes in WHERE_THINGS_ARE.md.
6. List live state that is not in git: scheduled tasks and triggers, running agents, cart firmware version and config, Opal MC version, open reminders. Put it in `continue/<lane>.md`.
7. Rewrite `continue/<lane>.md` (under 3,000 characters; headings State, Artifacts, Open, Constraints, Next step): ordered open items, exact next step, decisions pending from Andrew, gotchas not yet in DECISIONS or INVENTORY, and anything Andrew said that is not yet recorded. Long evidence goes in handoffs/ and is linked.
8. Cold-start check (gate, deterministic since 2026-12-15): `node scripts/ctx.mjs verify` passes (every lane pack builds, owner-critical text is present, continuation records are within limits) and `node scripts/ctx.mjs show <lane>` contains the live version, artifacts and next step from this chat. Any miss means fix the documents and rerun. No extra agent is started for this.
9. Mark ready: `echo <transcript bytes> > ~/.claude/handoff_ready/<session_id>` (Claude Code), and add a SESSION_LOG line "handoff ready".

## 3. What Andrew is told
Reply starts with: `Handoff ready. Start a new chat now.` Then, in this order:
- One sentence why (usage) and one sentence proof (`ctx.mjs verify` passed, commit/PR ids).
- The new-chat prompt in a code block.
- Which client and mode to use for the new chat (Claude Code or Cowork, regular chat), one line.
- "This chat stays readable; I make no further changes here." If Andrew keeps using this chat, run a delta audit (steps 2 to 9 for what changed) and give an updated prompt.
If the audit cannot finish (tool down, Mac offline), say exactly what is missing and what is safe, and still give the prompt for the portion that is verified.

## 4. New-chat prompt template (fill the brackets)
```
You are continuing Andrew's HBNF / Cart / Local Roots / D&U work. First read the BOOT block of oookkkaaayyy/hbnf-site PROJECT_MEMORY/START_HERE.md, then only the [lane] context pack (`node scripts/ctx.mjs show [lane]`, or PROJECT_MEMORY/context/[lane].md on branch context-packs). Search with `node scripts/ctx.mjs find` on demand. Say in your first reply which pack you read and its freshness (START_HERE BOOT step 1). Never call anything missing or not done without searching those files and the live systems; never rebuild anything LEDGER marks done. Standing authorizations and bans are in OWNER_RULES. Start with: [next step from continue/[lane].md]. If you cannot find something, check WHERE_THINGS_ARE.md, then search, before asking Andrew. Apply HANDOFF_PROTOCOL.md to this chat too: when it gets long, do the audit and give me the next prompt.
```

## 5. Rules that prevent "I can't find X"
- Nothing is created without a WHERE_THINGS_ARE.md row in the same session.
- Other agents (Codex, ChatGPT) deliver only through GitHub PRs or issues, never through chat paste; a PR title names the lane. Claude reviews and merges.
- Andrew is never the courier between agents.
- Continuity across Claude and ChatGPT: each bounded unit of work ends with a commit plus a PR or issue comment stating the exact next action, so whichever platform has allowance can resume from that issue or PR without a chat handoff.
- A new chat never relies on the old chat's memory; if a fact is needed, it is in a file or it is re-derived from live systems.

## 6. Cleanup (every run, before the closing reply)
With the Mac connected: `python3 ~/local-roots/work/run_cleanup.py $HOME` (dry run), then add `--apply` (needs delete permission in the device shell). Delete your own scratch files there and in Drive. Log anything else removed. Never delete firmware .bin files, secrets, rollbacks, uncommitted work or session history.
