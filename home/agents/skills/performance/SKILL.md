---
name: performance
description: Speed, jank, load/Core Web Vitals, slow queries or endpoints, bundle size, memory/CPU, or dev-server lag. Use code for incorrect behavior rather than speed.
---

# Performance

Reproduce the bottleneck under realistic device, dataset, network, and runtime conditions before editing; separate dev-tool overhead from production behavior.

Apply the smallest change fixing the measured cause (queries, payloads, caching/invalidation, rendering, bundles, long lists, resource lifecycles) while preserving correctness, authorization, and freshness. Test realistic edge conditions (long strings, empty/loading/error states, overlapping/repeated submits, cancellation, offline recovery).

Compare before/after under identical conditions and run regression checks. Label qualitative findings explicitly; vet every reported number with [benchmark-checklist.md](references/benchmark-checklist.md) and report a before/after table with run count and range.

## Optional methods

- Next.js / Turbopack dev lag, compile loops, bundle & server-component profiling: [debug-perf.md](references/debug-perf.md)
- Generated Next.js runtime/type noise: `~/.agents/skill-modules/next-runtime-triage/SKILL.md`
- Exhaustive release check: `~/.agents/skill-modules/ruthless-release-qa/SKILL.md`
- Sustained metric-improvement loop: `~/.agents/skill-modules/long-work/SKILL.md` ("When the goal is a number")

Use `code`, `frontend`, or `security` when correctness, UI structure, or trust boundaries are primary.
