---
name: frontend
description: Any user-visible product work: pages, components, layouts, styling, UI states, or small visual fixes. Load design modules only for specific aesthetics; use motion when animation is primary.
---

# Frontend

Start from the existing product, audience, workflow, brand, and brief. Infer routine choices; small UI fixes need no brief, plan, or interview.

## Ground the design in the subject

When visual direction is open, state subject, audience, and primary job in one line and proceed. Derive visuals from the subject's domain and materials. Build with realistic copy rather than lorem ipsum; use official brand SVGs or `simple-icons` for third-party logos.

## Design and build

- Establish clear action and information hierarchy; carry one cohesive direction across type, spacing, color, shape, copy, and interaction. Preserve the existing design system unless changing it is requested.
- Spend boldness in one memorable place; keep everything else quiet and cut unneeded decoration.
- Choose one typeface (or two clearly distinct ones) for this subject with a deliberate scale, body lines under ~80 chars, and slightly taller line-height for serif body text.
- Use borders, dividers, eyebrows, and numbering only when they convey structure (number genuine sequences only).
- Keep frequent feedback fast and subtle; use one orchestrated moment rather than per-section fade-ups or per-card hovers. Keep resting content visible without animation and honor reduced motion.
- Build every applicable workflow state: loading, empty, error, success, disabled, focus, keyboard, responsive, awkward/long content, overflow, localization, and stale data.
- Reuse project components and icon sets; remove superseded UI in scope without drifting into unrelated redesigns. Watch CSS specificity between section and component spacing rules.

## Defaults that read as generated

Use these only when the brief or subject specifically calls for them:

- Warm cream background + high-contrast serif display + terracotta accent (`#D97757`), or near-black (`#0B0B0B`, `#111`) + acid-green/vermilion accent.
- Broadsheet layout (hairline rules, zero radius, dense newspaper columns).
- SaaS card kit: uniform rounded cards, identical radius/shadows, gradient washes, purple gradients, gradient text.
- Template chrome: all-caps tracked eyebrows above every heading, `A · B · C` meta strings, `WORD — fragment` labels, tiny monospace data labels, `→` on links/buttons, one italic/colored headline word, `01 / 02 / 03` on non-sequences.
- Colored left accent borders on cards/callouts, fake browser/app frames, hand-drawn SVG icons, and metric-box heroes.

## Open direction: plan, check, build

Before coding a fresh direction, sketch: **Color** (4–6 named hexes), **Type** (families + roles), **Layout** (1 sentence + ASCII wireframe), **Principles** (subject-specific traits). Revise anything generic before building; open web pages with the most characteristic artifact of the subject's world. For wide-open exploration before committing to ship, list the obvious defaults and ignore them—build 2–3 rough throwaway prototypes as far apart as possible behind one switcher to mine unexpected shapes, then tighten the winner to production quality.

## Words

Write from the user's side in sentence case and plain verbs ("Save changes", not "Submit"; keep names consistent from "Publish" to "Published"). Errors explain what happened and how to fix it; empty states point to the next action. Skip filler and self-praise.

## Verify

Inspect rendered states at narrow and wide viewports while building (read `t3-preview` before T3 `preview_*` tools). Exercise primary paths and edge states; meet responsive, keyboard focus, contrast, ~44px touch target, and reduced-motion baselines silently. Drive project app drivers/feature maps on all listed entry points and update maps when flows change. Return before/after captures. For critiques, rank concrete findings (ship, revise, remove); for authorized builds, fix findings before finishing.

## Optional specialists

- Visual/copy anti-slop: `~/.agents/skill-modules/unslop/SKILL.md`
- Interaction feel & animation review: `~/.agents/skill-modules/taste-craft/SKILL.md`
- Substantial motion: `~/.agents/skills/motion/SKILL.md`
- 3D / WebGL / shaders: `~/.agents/skill-modules/3d-scenes/SKILL.md`, `~/.agents/skill-modules/web-shader-extractor/SKILL.md`
- UI language: `~/.agents/skill-modules/app-copy/SKILL.md`
- Requested aesthetic: `~/.agents/skill-modules/apple-design/SKILL.md`, `~/.agents/skill-modules/redesign-skill/SKILL.md`, `~/.agents/skill-modules/compact-landing/SKILL.md`
- T3 browser driving: `~/.agents/skill-modules/t3-preview/SKILL.md`
- Mobile UI: `~/.agents/skill-modules/mobile/SKILL.md`

Use `code`, `performance`, or `security` when that domain is primary.
