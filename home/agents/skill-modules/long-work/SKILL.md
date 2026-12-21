---
name: long-work
description: Multi-hour or multi-session work needing verifiable sub-goals, an out-of-checkout progress file that survives compaction, metric-improvement loops, worker orchestration, or clean pause/resume handoffs.
---

# Long work

## Plan before editing

1. State the outcome in 1–2 sentences in your own words (as the user will judge it) and name the disproving check—confirming intent alignment before starting a multi-hour or autonomous run.
2. Split into sub-goals that each leave the system working/committable, have their own verification check, and fit comfortably in one stretch of context.
3. Order riskiest or most uncertain sub-goals first; mark independent sub-goals for parallel disjoint workers.

## Keep the progress file outside the checkout

Maintain a Markdown progress/plan file **outside the git checkout** (e.g., workspace scratch folder or temp path—never polluting repo status). Record: the full task, sub-goals with status (`todo`, `doing`, `done`, `dropped`), decisions and rationale, verified evidence, and open questions. Update it as each milestone lands; reread it first after any compaction or restart.

Promote loose questions to sub-goals only once precisely stated. When parallel sessions share a plan, mark a sub-goal `doing` and save before starting.

## Execute

- Finish, verify, and commit one sub-goal before starting the next (each commit is a restore point).
- Update the progress file before code whenever reality changes the plan; drop sub-goals whose cost outgrows payoff and note why.
- For repetitive edits, hand-craft the first, codemod the rest, and verify the script reproduces the hand edit.
- Report progress at sub-goal boundaries (what landed, evidence, what's next). Done means the outcome's own check passes—not just ticked items.

## When the goal is a number

1. Fix the metric, better direction, and stop condition (target + minimum attempts).
2. Build and freeze a measurement harness reporting median across runs, error count, and work done; record baseline + green regression tests.
3. Make one hypothesis-named change per attempt; keep and commit only when the metric moves past noise with green tests, else revert cleanly. Log every attempt (kept or reverted) in the progress file.
4. On plateau, change category, combine near misses, or try a bolder move before stopping; never loosen the stop bar.
5. **Explore → distill:** If a winning exploratory branch grows large or messy, keep it as proof of the ceiling and run a fresh distillation pass (ideally cross-family) to land the 80/20 win in a small, reviewable PR.

## Directing workers

Run one unit end to end (brief, build, review, merge) before fanning out. Give each worker exact proof criteria and file boundaries; judge diffs and artifacts rather than summaries (re-verify on new pushes). Retry by cause (smaller scope on context exhaustion, same brief on drop, fallback model on outage; drop and replan after two failed retries).

## Pause or resume handoff

When pausing at a boundary or resuming another session's work, read [references/handoff.md](references/handoff.md).
