# Review Swarm — Publishing PR Reviews, Fixing & Convergence

## Phase 5: Publish the accepted PR review

Only when posting a PR review is authorized: post accepted, deduplicated findings as one GitHub review with
inline comments where valid diff positions exist. Use a top-level review item
for general findings. Every automated body begins with:

```markdown
> [!NOTE]
> Automated by **Review Swarm** — not written by a human
```

Maintain exactly one top-level sticky summary marked
`<!-- review-swarm-summary -->`; update it in place on every round. Include:

- round and head SHA;
- panel models actually used;
- actionable, nit, and ambiguous counts;
- fixes and verification results;
- nit dispositions and reasons;
- unresolved ambiguities with exact decisions needed;
- required CI state;
- compact prior-round history.

Do not post rejected/raw findings. Avoid duplicate inline comments by matching
the marker, path, line, and normalized finding title before creating a comment.

## Phase 6: Fix, verify, commit, and triage

Only when fixes are authorized: process actionable items by shared root cause, not one comment at a time. Commit, push, post, and resolve threads only when those external actions are also authorized. Otherwise finish with the local diff and evidence.

1. Inspect every caller of the shared function or primitive being changed.
2. Apply the smallest canonical fix. Delete obsolete duplicate paths only when
   the requested fix makes them dead and removal is safe.
3. Add or update one proportional regression check for non-trivial behavior,
   using the repository's existing test style. Skip manufactured tests for
   formatting, copy-only edits, or trivial corrections.
4. Discover verification from applicable `AGENTS.md`, changed files, package
   scripts, CI workflows, and repository tooling. Prefer
   the actual repository scripts and `~/.agents/skills/code/references/verification.md` when choosing checks.
5. Run targeted checks before each push. Before declaring clean, run the
   strongest practical repository handoff gate.
6. If the fix caused a failure, keep working and do not push. If a failure is
   demonstrably pre-existing or environmental, the valid fix may be pushed,
   but leave the affected thread unresolved and report exact evidence.
7. Stage only files required by accepted findings. Commit with a concise
   Conventional Commit message, then push normally to the existing PR head.

After a verified push:

- reply to human-authored actionable threads with the fix commit and exact
  verification result, then resolve them;
- resolve bot/panel actionable threads with the same traceability;
- resolve nits and record the reason in the sticky summary;
- leave ambiguous threads unresolved;
- for actionable top-level comments/review bodies that cannot be resolved,
  reply only when needed for traceability and record disposition in the summary.

Never resolve an actionable thread whose fix is unverified.

## Phase 7: Converge

For PRs, after each push:

1. Wait for required CI checks to complete. Do not wait indefinitely for
   optional bots without required status checks.
2. Refetch the PR head and all current review items.
3. Size the rerun to what the push changed. A fix confined to one area needs one reviewer with the lens that area calls for; rerun the full panel only when the push changed behavior across several lenses or reshaped the design. A push of formatting, copy, or a mechanical correction needs no rerun: verify it yourself. Each reviewer costs a full session, and the newest Claude model delegates readily, so the default is the smallest rerun that would catch a regression in what changed.
4. Re-arbitrate new and remaining items.
5. Repeat fix, verify, push, and triage.

GitHub and the current head SHA are the restartable source of truth. Before any
mutation, confirm the PR head still equals the SHA reviewed. If it moved, fetch
and restart the round; never push stale work over another contributor.

Use a convergence guard instead of a blind iteration cap. If substantially the
same finding survives two verified fix attempts, or reviewers alternate between
incompatible demands, reclassify it as ambiguous and show the evidence. Stop
immediately on permission failure, merge conflict, unsafe branch state, or a
protected safety boundary.
