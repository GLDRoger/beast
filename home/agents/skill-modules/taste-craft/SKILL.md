---
name: taste-craft
description: Design engineering craft for interaction feel, tactile components, gestures, and animation code review. Defers motion defaults and curves to the motion workflow.
---

# Design Engineering & Animation Craft

Motion defaults, frequency tiers, durations, curves, reduced-motion, and hover-gating live in `~/.agents/skills/motion/SKILL.md` and `~/.agents/skills/motion/references/values.md`—this module owns component craft, perceived speed, and animation review.

## Core principles

- **Taste is trained:** study great interactions in slow motion and replicate specific mechanics rather than guessing.
- **Unseen details compound:** optical alignment, hit-target forgiveness, clip-path precision, and sub-pixel stability separate software that feels built from software that feels generated.
- **Perceived performance beats raw choreography:** prioritize instant visual acknowledgment (first-frame press scale, optimistic transitions, zero artificial delays).

## Load only the reference needed

- **Reviewing existing animation/motion code (findings table + verdict):** [references/review-animations.md](references/review-animations.md) (and [references/review-standards.md](references/review-standards.md) for deep citations).
- **Interactive component patterns (buttons, drawers, menus, toasts, tabs):** [references/components.md](references/components.md) and [references/loved-components.md](references/loved-components.md).
- **Transforms, origins, drag, and gesture physics:** [references/transforms-and-gestures.md](references/transforms-and-gestures.md).
- **Performance profiling and slow-motion debugging:** [references/performance-and-debugging.md](references/performance-and-debugging.md).

## Quick craft checklist

- Every animation justifies its existence (feedback, continuity, orientation, explanation, rare delight) and respects frequency budgets.
- Trigger-anchored surfaces animate from their trigger (`transform-origin`), enter from `scale(0.95)` + opacity, and retarget cleanly when interrupted.
- Compositor properties (`transform`, `opacity`) by default; explicit properties only (no `transition: all`); hover gated behind `@media (hover: hover) and (pointer: fine)`; usable resting state without JS or motion.
