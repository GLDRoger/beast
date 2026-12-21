# Vet a performance number

Use whenever producing a number someone will act on (before/after, regression claim, optimization loop, library/setting choice). Answer from runs, not code reading. Quick ballparks may use one run (still verify no errors and that the work ran; label as one run); option comparisons are never ballparks.

## Before running

Write the claim sentence you expect to ship, confirm the benchmark measures the exact user-reported complaint (cold vs. warm, real data vs. mock) rather than an easier proxy, inspect what the script actually times/counts/ignores, and check machine load (`uptime`, core count). If background noise cannot be stopped, alternate runs between sides and disclose it.

## Seven checks

1. **Bottleneck:** Name what bounds it (CPU core, lock, disk, network, load generator) from a separate profiling run.
2. **Parity:** Both sides run tuned like production (release builds, flags, versions, data, pools, cache warmth).
3. **Physical limit:** Sanity-check against bandwidth/core math (removing a 10% stage caps total speedup at ~11%; exceeding limits means cache/no-op/bug).
4. **Errors:** Count failures and verify output correctness (fast rejections skew averages).
5. **Repeatability:** ≥5 alternating runs per side, reported as median and range; gaps inside noise are no difference.
6. **End-to-end share:** Measure the user-facing path at realistic scale and report micro-benchmarks as a fraction of it.
7. **Work actually ran:** Confirm requests hit the server, rows wrote, and results were consumed inside the timed window.

## Report

Lead with the verdict (faster, slower, no measurable difference, or inconclusive), followed by value + unit, run count, range, and bottleneck. Call it inconclusive if untuned, unbounded, or checks 4/7 were skipped, naming why.
