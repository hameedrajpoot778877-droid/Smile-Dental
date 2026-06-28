# ANIMATION_REFERENCE.md

All motion code lives in `frontend/public/css/animations.css` (the "what") + `frontend/public/js/animations.js` (the "when/trigger"). Component-specific motion (carousel, before/after slider, accordion) lives alongside those components instead — covered briefly here, fully in COMPONENT_MAP.md.

## Core principle

**Nothing animates until JS confirms it should.** Every `[data-reveal]` element starts at `opacity: 0` in pure CSS, so if JavaScript fails to load entirely, content would stay invisible — this is a deliberate trade-off accepted because the alternative (content visible by default, JS removes it to animate) risks a flash-of-unstyled-content on slow connections. Mitigated by keeping all animation JS small, synchronous-loading, and dependency-free.

## Scroll-triggered reveals

- **Mechanism**: one shared `IntersectionObserver` instance (`threshold: 0.15`, `rootMargin: '0px 0px -40px 0px'`) observes every `[data-reveal]` and `[data-reveal-group]` element on `DOMContentLoaded`. On intersect, adds `.is-visible` and immediately `unobserve()`s — each element animates exactly once, never re-triggers on scroll-back.
- **Variants**: `[data-reveal]` (fade+rise, default), `[data-reveal="scale"]` (fade+scale from 0.94), `[data-reveal="left"]`/`[data-reveal="right"]` (fade+slide 36px from that direction)
- **Stagger**: `[data-reveal-group]` wraps multiple children; each child gets `--stagger-index` set via JS (`Array.from(group.children).forEach((child, i) => child.style.setProperty('--stagger-index', i))`), and CSS applies `transition-delay: calc(var(--stagger-index, 0) * 90ms)`.
- **Dynamically injected content** (e.g. services cards added by `js/home.js` after an API call) must manually add `.is-visible` since they were never observed by the page-load-time observer pass — see the `grid.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-visible'))` line in `home.js`. This is a known limitation: such content does not get the scroll-reveal animation, it just appears.

## Signature element: the Arc draw-on

- **Mechanism**: SVG `<path>` with `stroke-dasharray: 1; stroke-dashoffset: 1; pathLength: 1` (the `pathLength` attribute normalizes the dash values to 0–1 regardless of actual path length, avoiding a JS measurement step). A second, separate `IntersectionObserver` (`threshold: 0.4`) adds `.is-drawn` to `.arc-underline` elements, triggering a `1400ms` `stroke-dashoffset: 0` animation.
- **Used on**: the hero headline underline (`index.html`). The treatment timeline's connecting path is a *static* decorative SVG, not animated — see ANIMATION_REFERENCE.md's note below on why some Arc instances are animated and some aren't.
- **Why the timeline path isn't animated the same way**: it's a background decoration behind already-revealing timeline steps; animating both simultaneously was judged as competing for attention rather than reinforcing the same moment. Documented here so a future contributor doesn't "fix" this as an inconsistency without understanding it was a deliberate restraint choice (see frontend-design guidance: "spend your boldness in one place").

## Animated counters

- **Mechanism**: `[data-count-to="12000"]` + optional `[data-count-suffix="+"]`. A dedicated `IntersectionObserver` (`threshold: 0.5`) triggers a `requestAnimationFrame` loop computing `1 - (1-progress)^3` (ease-out cubic) over 1400ms, formatting with `.toLocaleString()` for thousands separators.
- **Reduced motion**: if `prefers-reduced-motion: reduce`, the duration is forced to 0 and the final value is set immediately — no animation loop runs at all (not just visually instant, the JS branch is skipped).

## Parallax

- **Mechanism**: `[data-parallax="0.08"]` (the value is the speed multiplier). A single scroll listener (`passive: true`, throttled via a `ticking` flag + `requestAnimationFrame`) applies `translateY(scrollY * speed * -1)`.
- **Scope**: used only on the hero graphic decoration on `index.html` — never on content the user needs to read, per design-system guidance against parallax on readable text.
- **Reduced motion**: the entire parallax listener setup is skipped if `prefers-reduced-motion: reduce` is detected at script load — not just CSS-overridden, the JS never attaches the scroll listener at all.

## Hero entrance sequence (page load, not scroll)

- **Mechanism**: pure CSS — `.hero-sequence > *` children get staggered `animation-delay` via `:nth-child()` selectors (80ms, 200ms, 320ms, 440ms for the first four children) and a shared `hero-rise` keyframe (`translateY(20px)` → `0`, fade in).
- **Why CSS-only here and not JS-driven like the scroll reveals**: this fires on page load, not on scroll-into-view, so there's no "is it visible yet" check needed — CSS animation delays are sufficient and avoid an unnecessary JS dependency for this one effect.

## Floating ambient motion

- `.float-slow` — a 7s ease-in-out infinite `translateY` loop (±14px), used only on the abstract hero SVG illustration. Explicitly excluded from reduced-motion override removal of *all* motion at the component level too (it's also covered by the global `prefers-reduced-motion` CSS override, redundant-but-safe).

## Page loader

- A full-screen `.page-loader` overlay with a spinning ring (`.page-loader-arc`, CSS `border-top-color` spin) covers the page until the `window.load` event fires, then fades out (`opacity` transition) and removes itself from the DOM after 400ms. A 2.5s safety-net `setTimeout` force-hides it regardless, in `js/nav.js`, in case `load` is delayed by a slow image — this exists specifically so a slow network can never trap a user behind the loader indefinitely.

## Micro-interactions

- `.lift-on-hover` — `translateY(-4px)` on hover, 180ms
- `.nudge-on-hover svg` — `translateX(4px)` on the child icon only, used on "Learn more →" style links
- Card hover (`.card:hover`) — lift + shadow + border color change, 320ms

## Global reduced-motion handling (the most important rule in this file)

```css
@media (prefers-reduced-motion: reduce) {
  :root {
    --dur-fast: 0ms; --dur-base: 0ms; --dur-slow: 0ms; --dur-arc: 0ms;
  }
}
```
Because every transition/animation in the system uses these duration variables rather than hardcoded millisecond values, this single override neutralizes almost everything globally. Components with their own hardcoded keyframe durations (counters, parallax, page-loader spin) have a *second*, explicit reduced-motion override each — listed above per-section — specifically because the global variable override alone doesn't reach JS-driven `requestAnimationFrame` loops or `setInterval`-based timers.

## Performance notes

- One shared `IntersectionObserver` per *purpose* (reveal, arc-draw, counters) — four total observer instances on a page with all four features, not one per element. This was a deliberate choice once the gallery/blog pages were anticipated to have dozens of cards each.
- `will-change: opacity, transform` is applied only to actively-animating elements (`[data-reveal]`, `[data-parallax]`), not globally, to avoid unnecessary GPU layer promotion on static content.
