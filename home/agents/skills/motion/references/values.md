# Motion values and patterns

Concrete defaults for `motion/SKILL.md`. Prefer project tokens when they exist.

## Durations

| Element | Enter | Exit |
|---|---|---|
| Press feedback | 100–160ms | same or instant |
| Hover / color | 100–200ms | same |
| Tooltip / small popover | 125–200ms | ~100–130ms (subsequent toolbar tooltips: instant) |
| Dropdown / select / menu | 150–250ms | ~100–160ms |
| Modal / drawer / sheet / toast | 200–400ms | ~150–250ms |
| Rare emphasis (check, onboarding) | up to ~500ms | — |
| User-paced hold (hold to confirm) | hold duration (e.g. 2s linear) | ~200ms snap-back |

## Easing and springs

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);      /* enter and exit */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* on-screen move/morph */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);   /* iOS-like drawer */
```

Use `ease` for hover/color and `linear` for progress/marquees; prefer strong curves above over built-in `ease-out`.

```js
{ type: "spring", duration: 0.4, bounce: 0 }       // default, no overshoot
{ type: "spring", duration: 0.5, bounce: 0.2 }     // playful / drag-to-dismiss
{ type: "spring", stiffness: 400, damping: 40 }    // physics default (~2*sqrt(stiffness))
useSpring(value, { stiffness: 150, damping: 20 })  // pointer-following
// stiffness: 100, damping: 10 = visible bounce (playful/decorative only)
```

## Entry with visible resting state

```css
.toast {
  transition: opacity 300ms var(--ease-out), transform 300ms var(--ease-out);
  @starting-style { opacity: 0; transform: translateY(100%); }
}
```
Fallback without `@starting-style`: set `data-mounted` after first render and style start state on `:not([data-mounted])`.

## Stagger

```css
@keyframes enter { from { opacity: 0; transform: translateY(8px); } }
.item { animation: enter 250ms var(--ease-out) backwards; }
.item:nth-child(2) { animation-delay: 50ms; }
.item:nth-child(3) { animation-delay: 100ms; } /* cap past ~6 items */
```

## Scroll reveals, reduced motion, and hover

```css
@media (prefers-reduced-motion: no-preference) {
  .js-reveal .reveal:not(.is-visible) { opacity: 0; transform: translateY(12px); }
}
@media (prefers-reduced-motion: reduce) {
  .panel { transition: opacity 150ms ease; transform: none; }
  html { scroll-behavior: auto; }
}
@media (hover: hover) and (pointer: fine) {
  .card:hover { transform: translateY(-2px); }
}
```
Trigger scroll reveals once (`IntersectionObserver` or `useInView({ once: true, margin: "-100px" })`); for `clip-path`, animate `inset(0 0 100% 0)` → `inset(0 0 0 0)` under the same guard. In JS: `const reduce = useReducedMotion(); const closedX = reduce ? 0 : "-100%";`.
