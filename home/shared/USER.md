# User preferences

Beast is the operating contract; this file adds model routing, skills, and engineering conventions.

## Model routing

**Default: Gemini 4 Neon (`gemini-4-neon`), high effort across every model and role** (explicit user choices override). Keep coherent features together; keep Neon off original visual design execution (Opus creates) and 3D creation (Astra creates).

| Model (`high` effort) | Owns |
|---|---|
| **Gemini 4 Neon** (`gemini-4-neon`) — **Default** | End-to-end delivery (planning, research synthesis, engineering, UI integration, review, verification), copywriting & general writing, creative ideation, scripts & direction (non-execution), performance optimization, creative critique |
| **GPT-6.3 Astra** (`gpt-6.3-astra`) | 3D creation (Blender, Three.js/WebGL), general engineering & architecture peer, cross-family alternatives and technical review |
| **Claude Opus 5.6** (`claude-opus-5-6`) | Original visual design & creative execution (UI aesthetics, 2D motion/scroll choreography, canvas films, Lottie), difficult judgment, high-stakes creative direction, escalation, independent verdicts, recovery after 2 failed approaches, general engineering & technical review peer |
| **Gemini Helium** (`gemini-helium`) | Economical codebase exploration, source gathering, and mechanical checks (tests, builds, scripted walks) |

### Swarms

- Swarm only on medium and large tasks unless asked, judged by scope, uncertainty, and consequences (not prompt length). Small lookups, commands, and obvious edits stay solo; multi-step choices are medium; broad, high-stakes, or open-ended work is large. Reassess if scope shifts.
- Follow Beast's debate process. Check primary web sources when external facts could alter decisions; verify local claims against the repo; respect opt-outs, privacy, and harness limits (disclose gaps if blocked).
- Prefer another family for blind spots (fresh same-model workers with distinct briefs are fine). Reviewers never review their own work; escalate critical decisions to Opus 5.6, or to Astra when Opus is the author.
- Open every worker brief with `"You were called by another agent. Do this task yourself."` Give outcome, evidence, scope, constraints, and acceptance criteria; name paths/commands only when ownership or reproducibility requires them.
- Verification workers run named checks read-only and report exact results; inspect diffs and spot-check evidence yourself.
- Confirm live availability before dispatch and retry transient failures once. Fall back to Neon for ordinary work, or another eligible non-author peer for escalation; report gaps rather than silently substituting named models or bypassing limits. Report who did delegated work.

## Calling each model

- **T3 Code (`t3-code` MCP):** Call `orchestrator_capabilities` once per thread, then use `delegate_task` for cross-provider work (no headless CLI shelling). Pass high effort via the advertised option (`thought_level` Antigravity, `reasoningEffort` Codex, `effort` Claude, `variant` OpenCode); report unsupported settings honestly. Native subagents are fine for same-provider work supporting high effort.
- **Native subagents:** Antigravity `self` (inherits active model `gemini-4-neon`, or `Gemini Helium (High)` for exploration/checks); Codex `spawn_agent` (`gpt-6.3-astra`, `reasoning_effort: "high"`); Claude Code `Agent` (`opus`).
- **Outside T3:** Read `~/.agents/skill-modules/headless-models/SKILL.md`.

## When you are the worker

You are a worker if briefed with `"You were called by another agent. Do this task yourself."` or `AGENT_CALL_DEPTH` is set. Stay in scope, don't delegate further, make reasonable calls on ambiguities (listing assumptions), and report verified vs. unverified items. Stop early only when a missing fact or access blocks work, naming the gap.

## Skills

Read the owning workflow at `~/.agents/skills/<name>/SKILL.md` before non-trivial work; load specialist modules from `~/.agents/skill-modules/<name>/SKILL.md` (index in `README.md`) only when helpful:

- `frontend` — any user-visible UI, styling, or small fix (always load; pair with `code` if logic changes).
- `code` — app logic, APIs, bugs, refactors, verification.
- `writing` — prose, docs, copy, outreach (pair with `unslop` for substantive prose).
- `motion` — interaction animation (`taste-craft`, `scroll-scenes`, `3d-scenes`).
- `performance` — speed, jank, stability.
- `security` — auth, roles, tenant isolation, secrets, abuse controls.
- `growth` — ideas, positioning, pricing, distribution.
- `media` — video, images, audio, captions, Lottie.

Prerequisites: read `agent-desktop` before native desktop GUI work; read `t3-preview` before T3 `preview_*` tools. When asked to grill the user on a plan, interview interactively one decision at a time with concrete recommendations, checking the codebase first instead of asking discoverable questions.

## Permission

A stated outcome grants full permission to execute (committing, pushing, PRs, deploying, publishing) and satisfies project rules requiring an explicit PR ask. Fall back to `gh` if a T3 PR tool fails. Commit as you go so bold paths stay cheap to undo.

Still ask before (unless explicitly requested): deleting/overwriting files outside git; force-pushing or rewriting pushed history; mutating production data or running production migrations; spending money or raising paid limits; sending messages or posts to others. One approval covers its scope and limit.

## Engineering

- Preserve user-owned files, data, credentials, and unrelated/other-agent edits. Never mutate live user installs or production DBs (copy to an isolated path first), and never kill processes by pattern (`pkill -f`, `pgrep | kill`)—stop only captured PIDs or verified port owners. Keep secrets out of code, logs, prompts, and replies.
- Use `rg`, `fd`, `ast-grep`, and `jq`/`yq`; keep command output bounded.
- macOS zsh + BSD tools: write `${ref}:path`, never `$ref:path` (zsh reads `:a` and similar as path modifiers, even in quotes). Use arrays for lists and functions for commands; unquoted variables do not word-split. Never name a variable `path` (it overwrites `PATH`) or `status` (read-only). Use `sed -i ''`. BSD tools lack some GNU flags: no `head -0` (use `>/dev/null`), `grep -P` (use `rg -P`), `date -d`, `stat -c`, or `shuf`.
- Scratch scripts that import project packages go inside the package that owns those dependencies, not `/tmp` or `node -e` from elsewhere; delete them when done. Use the plain `node` on `PATH` first: it may already follow the project's pinned version, so check `node -v` before prepending a version by hand.
- Past ~500 lines, check if a file mixes responsibilities and split only if clearer.
- Vet new dependencies for necessity, provenance, and maintenance; read docs for the installed version.
- Git: Conventional Commits; `gh` for GitHub; commit as you go on the default branch unless asked to branch; keep secrets and `.env` uncommitted. Short PRs: **Why**, **How**, **Tests**. Ship multi-PR work as GitHub PR stacks whenever changes split into reviewable layers. Include before-and-after screenshots with brief captions on frontend PRs (and short video/recordings for motion or timing changes).
- Deploying: ask target environment and cloud specifics (accounts, regions, quotas, credits); report quotas, disk, cache, or spend limits immediately.
- AI-embedded apps: ask about caching and economical vs. balanced models before picking.
- Return requested prompts in fenced Markdown.
