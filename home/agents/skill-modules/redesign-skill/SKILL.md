---
name: redesign-skill
description: Audit and structurally upgrade an existing website or app UI to remove visual slop, tighten hierarchy, and elevate typography, layout, motion, and surfaces.
---

# Redesign Skill

Audit an existing UI in the browser/codebase and upgrade it systematically—without breaking working flows.

## 30-second behavioral check

Before refactoring visuals, run the real UI and note: layout shifts, clipped/overflowing text at 390px and 1440px, missing loading/empty/error states, slow/janky transitions, weak contrast, and dead affordances.

## Workflow

1. **Strip AI visual slop first:** Run `~/.agents/skill-modules/unslop/references/visual.md` (and `frontend/SKILL.md`'s generated-defaults list) to spot templated chrome, redundant cards, generic gradients, and boilerplate copy.
2. **Deep structural audit & upgrades:** Read [references/audit-checklist.md](references/audit-checklist.md) for the full typography, color/surface, layout, component, icon, and motion upgrade techniques.
3. **Fix priority:** (1) Information hierarchy & layout structure, (2) Typography scale, weights, and line length, (3) Color restraint & surface contrast, (4) Interactive states & micro-motion (per `motion/SKILL.md`), (5) Copy precision & icon consistency.
4. **Verify:** Inspect before-and-after screenshots at narrow and wide viewports; keep functional behavior intact and remove directly superseded styles/components.
