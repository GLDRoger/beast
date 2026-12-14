---
name: security
description: Authentication, authorization, roles, tenant isolation, secrets handling, abuse/rate limits, vulnerable dependencies, or security audits.
---

# Security

Identify assets, actors, trust boundaries, and authorized scope. Trace auth, tenant/role policy, privileged clients, validation, and error paths before modifying controls.

Enforce least privilege at the owning server/database boundary, validate untrusted input, fail closed on missing auth, and keep secrets out of client bundles, logs, reports, and fixtures.

Use the repo's actual security and CI gates alongside primary sources for external security/dependency behavior. Prove allowed and denied paths (logged-out, wrong role, other tenant, inactive account, malformed input, privileged ops, rate-limit retries). Verify DB/RLS policies against an isolated database—mocks prove only mocked contracts.

Load `~/.agents/skill-modules/rate-limit/SKILL.md` for abuse/cost-sensitive routes. Follow project incident procedures; keep audits read-only (no live data mutation, monitoring resolution, or disclosure without authorization). State evidence boundaries and residual risk.
