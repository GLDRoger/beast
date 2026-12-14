---
name: code
description: Software behavior changes: app logic, APIs, bug fixes, types, tests, scripts, config, or refactors. Use frontend for user-visible UI; writing for standalone prose.
---

# Code

Trace the affected behavior and failure path before editing, and choose a check that can disprove the fix.

## Implementation

- Solve root causes in the canonical path; keep validation, policy, translation, and observability at their owning boundaries.
- Use narrow types and existing contracts. Validate untrusted input; preserve auth, tenant boundaries, and atomicity.
- Handle retries, partial failure, stale input, cancellation, and cache invalidation. Update callers and reverse paths when contracts change.

## Verification

Read [verification.md](references/verification.md) when choosing checks for behavior, dependency, config, data, or security changes. Use the repository's package manager and scripts after inspecting what each command does.

Run the focused success/failure check, then the relevant broader gate. Prove the actual behavior—builds prove compilation, mocks prove only mocked contracts. When a change alters observable behavior, hand back something concrete to inspect (statechart, capture, or before/after numbers). When the repo has an app driver and feature map (`verify-*`), drive every listed entry point.

When the same mistake recurs twice, fix the class: make it impossible by design, then types, then a lint/CI check naming the fix, then a regression test (show it failing on the old bug); instruction text is last resort.

## Optional specialists

Load only when needed:

- Domain contracts / state models / property tests: `~/.agents/skill-modules/domain-modeling/SKILL.md`
- Visual flow diagram to judge before coding: `~/.agents/skill-modules/statecharts/SKILL.md`
- Architecture review or audit plan: `~/.agents/skill-modules/improve/SKILL.md`
- Streaming or abuse controls: `~/.agents/skill-modules/ai-streaming/SKILL.md`, `~/.agents/skill-modules/rate-limit/SKILL.md`
- Generated Next.js runtime/type noise: `~/.agents/skill-modules/next-runtime-triage/SKILL.md`
- Independent multi-angle review or exhaustive release QA: `~/.agents/skill-modules/review-swarm/SKILL.md`, `~/.agents/skill-modules/ruthless-release-qa/SKILL.md`
- Strict branch maintainability review: `~/.agents/skill-modules/thermo-nuclear-code-quality-review/SKILL.md`
- Long multi-stage work, pause/resume, or handoff: `~/.agents/skill-modules/long-work/SKILL.md`

Use `frontend`, `security`, or `performance` when that domain owns the task.
