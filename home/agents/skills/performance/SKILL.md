---
name: performance
description: Speed, jank, load/Core Web Vitals, slow queries or endpoints, bundle size, memory/CPU, or dev-server lag. Use code for incorrect behavior rather than speed.
---

# Performance

Name the exact user-reported scenario (e.g., warm resume after sleep vs. cold launch, real dataset vs. mock) and verify your benchmark reproduces that complaint—not an adjacent proxy—under realistic device, dataset, network, and runtime conditions before editing; separate dev-tool overhead from production behavior.

Apply the smallest change fixing the measured cause (queries, payloads, caching/invalidation, rendering, bundles, long lists, resource lifecycles) while preserving correctness, authorization, and freshness. Test realistic edge conditions (long strings, empty/loading/error states, overlapping/repeated submits, cancellation, offline recovery).

Compare before/after under identical conditions and run regression checks. Label qualitative findings explicitly; vet every reported number with [benchmark-checklist.md](references/benchmark-checklist.md) and report a before/after table with run count and range. For ambitious ceilings (e.g., >50% cuts), a licensed exploratory branch may prove the gain first before distilling the 80/20 win into a small, clean PR (ideally with a fresh cross-family model).

## Optional methods

- Next.js / Turbopack dev lag, compile loops, bundle & server-component profiling: [debug-perf.md](references/debug-perf.md)
- Generated Next.js runtime/type noise: `~/.agents/skill-modules/next-runtime-triage/SKILL.md`
- Exhaustive release check: `~/.agents/skill-modules/ruthless-release-qa/SKILL.md`
- Sustained metric-improvement loop: `~/.agents/skill-modules/long-work/SKILL.md` ("When the goal is a number")

Use `code`, `frontend`, or `security` when correctness, UI structure, or trust boundaries are primary.
