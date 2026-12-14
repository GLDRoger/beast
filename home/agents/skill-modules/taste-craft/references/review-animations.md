# Reviewing Animations

Review animation and motion code as a senior motion designer against `~/.agents/skills/motion/SKILL.md` (single source of motion rules) and `~/.agents/skills/motion/references/values.md`. Flag regressions; approval is earned. Load [review-standards.md](review-standards.md) when a finding needs deep physicality, interruptibility, performance, gesture, or debugging detail.

## Escalation triggers (flag on sight)

- `transition: all`
- `scale(0)` entrances, or pure fade on a trigger-anchored element
- `ease-in` on any UI interaction
- Delay or travelling entrance on keyboard shortcuts, command palettes, or 100+/day actions
- Duration outside `motion/references/values.md` ranges with no stated reason
- `transform-origin: center` on trigger-anchored popovers, dropdowns, or tooltips
- Keyframes on rapidly triggered/reversible UI (toasts, toggles) instead of interruptible transitions/springs
- Layout-property animation (`width`, `height`, `margin`, `padding`, `top`, `left`) with no reflow need or jank check
- Framer Motion `x`/`y`/`scale` dropping frames under load, or updating a parent CSS variable to drive child transforms (recalc storm)
- Missing `prefers-reduced-motion` handling, ungated `:hover` motion, or resting content hidden until animation runs
- Scroll hijacking outside a deliberate scroll scene; symmetric press/release or hold timing; staggers on frequently updated lists

## Remedial order (prefer earlier moves)

1. **Delete** pointless or latency-adding motion.
2. **Reduce** duration, distance, or property count.
3. **Fix easing** (`ease-in` → strong `ease-out` / `ease-in-out`).
4. **Fix origin & physicality** (trigger `transform-origin`; `scale(0.95)` + opacity).
5. **Make interruptible** (keyframes → transitions/springs).
6. **Move to compositor** (`transform`/`opacity`, WAAPI).
7. **Fix asymmetry** (faster exits; slow hold, ~200ms snap-back).
8. **Polish** (subtle blur crossfade, capped 30–80ms stagger, `@starting-style`, springs).
9. **Fix accessibility & cohesion** (`prefers-reduced-motion`, hover media query, visible resting state).

## Required output format

### Part 1: findings table
One row per issue: `| Before | After | Why |` (concise, concrete code/property changes).

### Part 2: verdict
**Pass**, **Pass with notes**, or **Revise**, naming the highest-impact fix first.
