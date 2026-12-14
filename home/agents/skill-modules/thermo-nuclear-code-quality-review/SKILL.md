---
name: thermo-nuclear-code-quality-review
description: Strict, high-bar branch maintainability and architecture review targeting bloat, scattered conditionals, weak invariants, duplicate paths, and over-engineering.
---

# Thermo-Nuclear Code Quality Review

Review the entire branch diff (and surrounding touched modules) as a principal engineer optimizing for long-term clarity, minimal surface area, and ironclad invariants. Default to flagging; approval requires clean architecture, not just passing tests.

## Core standards & what to flag aggressively

1. **Single source of truth & ownership:** Flag duplicated logic, parallel implementations, pass-through wrappers, and business rules leaking across layer boundaries.
2. **File & function cohesion:** Flag god files (>~500 lines mixing unrelated concerns), multi-responsibility functions, and deep nesting where early returns or clean decomposition clarify control flow.
3. **Scattered conditionals & stringly-typed state:** Flag repeated `if`/`switch` branching on the same discriminant across files, boolean-flag soup, and implicit state machines that belong in a discriminated union, lookup table, or state model.
4. **Defensive clutter vs. real boundaries:** Validate once at the untrusted boundary; flag redundant null checks, swallowed exceptions, silent fallbacks, and speculative try/catch blocks inside already-typed internal paths.
5. **Diff discipline & dead weight:** Flag unused exports, dead code, commented-out blocks, speculative abstractions built for one caller (YAGNI), half-migrated old paths left behind, and unrelated drive-by churn.
6. **Tests that prove behavior:** Flag brittle implementation-coupled mocks, tautological tests that pass when behavior breaks, and missing regression tests for changed failure modes.
7. **Contracts & runtime safety:** Check concurrency, resource cleanup, partial failure, idempotency, error propagation, and type narrowing (no unchecked `as` casts or `any` escapes).

## Preferred remedies

- **Delete** dead code, speculative wrappers, and redundant branches first.
- **Consolidate** duplicate code into one canonical helper at the owning layer.
- **Push invariants into types/schemas** so impossible states cannot be represented.
- **Replace scattered conditionals** with data tables, discriminated unions, or focused polymorphism.
- **Split mixed files only when responsibilities separate cleanly** (never shatter one cohesive flow into tiny indirection files).

## Output format & approval bar

Be direct, evidence-first, and specific—cite exact `file:line`, explain the concrete failure mode or maintenance tax, and give the minimal clean fix.

1. **Blocking defects & structural debt** (ranked by severity; must fix before merge).
2. **Targeted simplifications** (high payoff, small diff).
3. **Verdict:** **Approve**, **Approve with minor nits**, or **Request changes** — block merge if the diff introduces duplicate ownership, scattered state logic, swallowed errors, untested failure paths, or avoidable complexity.
