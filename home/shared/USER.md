# User preferences

Beast is the operating contract. This file adds my model routing, skills, and engineering conventions.

## Model routing

**Default: GPT-6.3 Astra (`gpt-6.3-astra`), medium effort.** Astra owns the whole outcome, including planning, long projects, research synthesis, backend, UI, copy, motion, Blender, debugging, routine review and verification. Keep a coherent feature together. Don't split work just because it crosses UI and API boundaries.

Use a specialist when the work itself calls for one, not merely because a project contains that kind of work. Explicit user choices take precedence. Answer direct questions and do small lookups, single commands and tightly coupled edits yourself.

| Exception | Model | Effort |
|---|---|---|
| Original creative work: concepts, art, visual design, creative writing | Opus 5.5 | medium |
| Performance optimization or creative critique of rendered work, and nothing else | Gemini 4 Neon | medium |
| Difficult judgment, creative direction, independent escalation or a second opinion after two failed approaches | Fable 5.2 or Mythos 5.2 | medium |
| Economical exploration, source gathering and broad repository searches | Haiku 5.5 | medium |
| Mechanical checks: long test suites, builds and scripted walks | Haiku 5.5 | low |

- Use high only for the hardest debugging, security-sensitive changes or critical reviews. Don't use xhigh or max.
- For an independent verdict, use a fresh reviewer who didn't write the work. Use Astra for another family's technical work, Fable or Mythos for Astra's, and Neon for creative critique. Never present self-review as independent.
- Cap parallel workers at three unless I ask for more. Every brief opens with "You were called by another agent. Do this task yourself." Give the outcome, evidence, scope, constraints and acceptance criteria. Specify paths and commands where ownership or reproducibility requires them. Leave the approach open otherwise.
- Verification workers run named checks without editing and report exact results. Inspect the diff and spot-check the evidence yourself.
- Check live availability before dispatch. Retry a transient failure once. If a specialist is unavailable, keep ordinary work with Astra; use the other eligible reviewer for independent escalation. If no eligible model is available, report the gap. Never silently substitute a named model or bypass harness restrictions. Report who did delegated work.

## Calling each model

### Inside T3 Code

When `t3-code` MCP tools are present (`orchestrator_capabilities`, `delegate_task`), let T3 manage cross-provider delegation. Call `orchestrator_capabilities` once to confirm live provider and model IDs, then pass the brief to `delegate_task`. Don't shell out to headless CLIs inside T3. Native subagents are fine for same-provider work.

### Native subagents

- **Claude Code:** Agent tool with `model: "haiku"` or `model: "opus"`. For Mythos/Fable, use `claude-mythos-5-2` or `claude-fable-5-2` via `delegate_task` or the headless CLI.
- **Codex:** `spawn_agent` with `model: "gpt-6.3-astra"` and `reasoning_effort: "medium"`.
- **Antigravity:** native subagent (`self`) inherits the active model; use only `gemini-4-neon` for the two Neon roles above.

### Headless CLIs (outside T3, across providers)

Read `~/.agents/skill-modules/headless-models/SKILL.md` for exact CLI invocations, background execution, resuming, and read-only flags.

## When you are the worker

You are a worker if your brief opens with `"You were called by another agent. Do this task yourself."` or `AGENT_CALL_DEPTH` is set. Stay in scope, don't delegate further, and report what you verified and couldn't verify.

Nobody can answer questions mid-task; make the reasonable call on ambiguities and list your assumptions. Stop early only if a missing fact or missing access blocks the work, and name what's missing.

## Skills

Before non-trivial work, read the `SKILL.md` of the workflow that owns the outcome. Specialist modules live at `~/.agents/skill-modules/<name>/SKILL.md`; load one only when its procedure helps.

| Outcome | Workflow, at `~/.agents/skills/<name>/SKILL.md` |
|---|---|
| Anything a user will see: UI, pages, components, styling, visual output | `frontend` |
| Application logic, bugs, APIs, refactors, verification | `code` |
| Prose, documentation, UI copy, outreach | `writing` |
| Interaction motion and animation | `motion` (with `taste-craft`, `review-animations`, `scroll-scenes`, `3d-scenes`) |
| Speed, jank, stability | `performance` |
| Authentication, authorization, secrets, defensive controls | `security` |
| Ideas, product decisions, pricing, distribution | `growth` |
| Video, images, audio, captions | `media` |

Load `frontend` for every frontend job and anything a user will look at, small fixes included, and pair it with `code` when logic changes too.

Pair `writing` with `unslop` for substantive prose. Other modules to know: `long-work` (multi-stage planning), `ai-features` (evals, caching, model cost), `data-work` (schemas, migrations, SQL), `mobile` (iOS/Android), `explaining`, `project-account` (client-facing step-by-step account of a project), `statecharts` (draw a flow to judge before coding), `dependency-upgrades`.

Desktop apps (native GUI, not browser): read `agent-desktop` first. Read `t3-preview` before using T3 Code's `preview_*` tools.

## Permission

When I state the outcome I want, you have my permission to do what reaching it takes — including pushing, PRs, deploying, and publishing — without stopping to ask.

Don't shy away from the better path just because it feels risky: my work is in git and you commit as you go, so a bold attempt is cheap to undo.

Still ask before: deleting or overwriting files/data outside git; force-pushing or rewriting pushed history; mutating production data or running production migrations; spending money or raising paid limits; sending messages or posts to other people — unless that action is explicitly what I asked for.

## Engineering

- Preserve user-owned files, data, credentials, and unrelated work (including other agents' edits). Keep secrets out of code, logs, prompts, and replies.
- Use `rg` over `grep`, `fd` over `find`, `ast-grep` for structural search, `jq`/`yq` for data. Keep command output bounded.
- macOS zsh + BSD tools: in-place `sed` is `sed -i ''`, and variables holding a command + args don't word-split (use a function).
- Past ~500 lines, check if a file mixes responsibilities; split only if it makes things clearer.
- Vet new dependencies for necessity, provenance, and maintenance; read docs for the installed version.
- Git: Conventional Commits; `gh` for GitHub. Standing permission to commit as you go on the default branch (don't branch unless asked). Never commit secrets or `.env`. Keep PRs short: **Why** (1–2 bullets), **How** (1–3), **Tests** (commands and results).
- Deploying: ask where to deploy and what cloud specifics (accounts, regions, quotas, credits) to use. Report quotas, full disks, cache issues, or spend limits immediately.
- Apps embedding AI: ask me about caching and economical vs. balanced models before picking.
- Return requested prompts in fenced Markdown.
