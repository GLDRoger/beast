# Choose verification from behavior and risk

Start from the changed contract and a falsifying check. Judge risk by behavior, not extension (JSON configures auth; Markdown/MDX can execute code). Inspect manifests, lockfiles, CI, and tests before running commands—verify scripts won't hit live services or mutate external data.

| Change | Meaningful evidence |
|---|---|
| Prose / instructions | Read final text, verify paths/links, review scoped diff; spot-check realistic cases for behavior rules. |
| App behavior | Reproduce or write a failing regression; verify success and failure paths plus applicable type/lint/build checks. |
| Dependencies / lockfile | Manifest/lockfile sync, compatibility, runtime tests, provenance/security review; use locked install in a safe env. |
| Config / CI / compiler / runtime | Parse with owning tool, inspect effective resolved setting in precedence order, exercise affected runtime boundary. |
| Auth / secrets / payments | Allowed and denied paths, tenant/role isolation, error paths, zero secret leaks, project security gates. |
| Schema / migration / RLS / RPC | Contracts and callers, atomicity, concurrency, access control, failure recovery on an isolated DB; preserve migration/backup order. |
| UI / responsive / motion | Narrow and wide rendered states, keyboard/focus, errors, awkward content, reduced motion. |
| Performance | Comparable before/after measurements alongside full correctness checks. |

Report unexercised boundaries, existing evidence, and what access/fact would close them—keep unavailable checks explicit rather than passing or substituting weaker ones.

**Two-edit test check:** break the claimed behavior (must fail); refactor internals preserving observable behavior (must still pass). For risky small edits, prove the core safety invariant against real code—check wire formats, stored columns, feature flags, cross-language readers, and teardown timing. Run new checks when evidence or scope changes; skip identical reruns.

**Bootstrap missing verification:** Before running large autonomous or repeated changes on a repo that lacks end-to-end proof, ask what is missing to self-verify against reality (isolated prod-like DB clone, CDP/CLI app driver, concise feature map, or categorical lint/type bans for recurring footguns) and build the smallest high-leverage harness first—don't automate on top of an unverified inner loop.
