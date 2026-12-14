---
name: motion
description: Primary animation work: micro-interactions, state transitions, scroll scenes, gesture feel, timing, and easing. Use frontend for structural UI; load taste-craft (review mode) to review existing motion.
---

# Motion

Single source of truth for motion rules across all design/motion modules. Give every transition a clear job: feedback, continuity, orientation, explanation, or rare delight—otherwise keep changes instant (deleting pointless motion is often best).

## Frequency and resting state

- Scale motion to frequency: keyboard shortcuts and 100+/day actions respond immediately (no delay/travelling entrance; at most 100–150ms opacity/position continuity or first-frame press feedback); tens/day gets subtle motion; occasional surfaces (modals, drawers, toasts) get standard motion; rare moments can be expressive. Keep live data displays, charts, and active forms still unless explaining data change.
- Render usable resting states first, independent of JS, scroll triggers, or staggers. Keep real progress visible; show success only on completion.

## Timing, easing, and interruptibility

- **Duration ranges** (justify any exception): press 100–160ms; hover/color 100–200ms; tooltips/small popovers 125–200ms; dropdowns/menus 150–250ms; modals/drawers/sheets/toasts 200–400ms; rare emphasis up to ~500ms; user-paced drags/holds follow the user.
- **Asymmetry:** exits run ~2/3 of enter time; user holds stay slow while cancel/release snaps back in ~200ms.
- **Easing:** strong ease-out for enter/exit; ease-in-out for on-screen movement/morphs; plain `ease` for hover/color; `linear` for progress/marquees. Avoid ease-in on UI. Prefer project tokens or [values.md](references/values.md).
- **Springs & interruptibility:** use transitions or springs (default bounce `0`; `0.1–0.3` only for playful/drag-to-dismiss) on rapidly triggered, reversible, or gesture-driven UI so motion retargets cleanly; reserve keyframes for one-shot sequences.

## What moves

- Animate compositor properties (`transform`, `opacity`) by default; `color`, `filter`, and `clip-path` on small areas. Animate layout properties only when true reflow is required (e.g., accordions) and verify zero jank. Name explicit properties—never `transition: all`.
- Keep geometry physical: enter from `scale(0.9–0.98)` + opacity or 4–12px translate (never `scale(0)`). Anchor popovers/menus/tooltips to their trigger (`transform-origin`); center modals; exit toward origin.
- Stagger only occasional/rare group entrances: 30–80ms step, last item starting within ~300ms, cap at ~6 items. Show frequently updated lists, search results, and tables immediately. Prefer one orchestrated moment over per-section reveals.
- Keep native scrolling; run scroll reveals once over short distances via CSS scroll-driven animations or `IntersectionObserver` (not scroll handlers). Gate hover motion behind `@media (hover: hover) and (pointer: fine)`.

## Accessibility and verification

Under `prefers-reduced-motion: reduce`, remove movement (translate, scale, parallax, scroll-linked/autoplaying motion, smooth scrolling) and keep short opacity/color cues so every state stays reachable. Preserve focus, keyboard behavior, and input responsiveness. Inspect interruption, reversal, narrow layouts, and 2–5× slow motion; check jank under CPU throttling when needed.

## References and craft modules

- Exact curves, spring configs, and code patterns: [values.md](references/values.md)
- Interaction craft and animation review: `~/.agents/skill-modules/taste-craft/SKILL.md`
- Panel/route/loading transitions: `~/.agents/skill-modules/transitions-dev/SKILL.md`
- Scroll-driven narratives: `~/.agents/skill-modules/scroll-scenes/SKILL.md`
- 3D / WebGL motion: `~/.agents/skill-modules/3d-scenes/SKILL.md`
- Visual anti-slop: `~/.agents/skill-modules/unslop/SKILL.md`

Use `frontend` for layout/UI structure, `performance` for measured bottlenecks, and `media` for video deliverables.
