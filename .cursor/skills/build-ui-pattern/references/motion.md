# Motion

Principle: motion is declarative (a prop or wrapper), subtle, token-timed, and fully disabled or reduced to opacity under `prefers-reduced-motion: reduce`. No AOS, no jQuery, no global initializers.

## Timings & easing
| Token | Use |
|---|---|
| `--duration-fast` 120ms | tooltips, color changes |
| `--duration-base` 200ms | buttons, cards hover, inputs |
| `--duration-medium` 240ms | dropdowns, drawer |
| `--duration-slow` 450ms | image hover zoom, reveal |
| `--ease-standard` ease-out | default |
| `--ease-spring` cubic-bezier(.22,1.2,.36,1) | hover reveals, playful lifts |

## Keyframes (add to globals.css under `@theme` as `--animate-*`)
`fade-in` (opacity 0→1, 300ms), `fade-in-long` (800ms), `rise-in` / `drop-in` (opacity + translateY ±16px, 400ms), `pop-in` (scale .3→1.05→.95→1, 600ms), `pop-in-up` (translateY 40px→-8px→0), `panel-in` (translateY 10px→0, ~0.21s — used for dropdown/menu panels), `sheen` (diagonal light sweep across a card/button on hover, 700ms), `beat` (scale 1→1.04→1, infinite, for live dots/CTAs).
Use as `motion-safe:animate-rise-in`. Entrance animations run once.

## Scroll reveal — `<Reveal>` [C]
```tsx
<Reveal effect="fade-up" delay={100} duration={600} once>
  <FeatureCard ... />
</Reveal>
```
Props: `effect: fade|fade-up|fade-down|fade-left|fade-right|zoom-in|zoom-out|flip-up|flip-left|slide-up|slide-left|slide-right`, `delay` (ms, multiples of 50 or 100), `duration` (default 500), `once` (default **true**; `false` = "mirror": hides again when it leaves view), `offset` (rootMargin, default `"0px 0px -10% 0px"`), `as` (element).
Implementation outline (write original code):
1. `useInView(ref, { once, rootMargin })` with one shared IntersectionObserver per options set.
2. Render children in a wrapper with `data-reveal={effect}` and `data-inview={inView}`; CSS in globals defines start transforms per effect and the end state, using `transition: opacity, transform var(--duration) var(--ease-standard) var(--delay)` with inline CSS vars for delay/duration.
3. SSR safety: content must be visible without JS. Apply hidden start state only after hydration (`html.js-ready` class set in a tiny client effect in root layout) so no-JS and crawlers see content.
4. Reduced motion: `@media (prefers-reduced-motion: reduce) { [data-reveal] { opacity: 1 !important; transform: none !important; } }`.
Stagger helper: `<RevealGroup stagger={100}>` assigns increasing delays to children.

## Hover reveal — `<HoverReveal>` [S]
Card/image where secondary content slides in on hover/focus-within: `direction: up|down`, distance `--reveal-distance` (32px), transition `var(--duration-slow) var(--ds-ease-spring)`. Must also reveal on `:focus-within` for keyboard users and be always-visible on touch (`@media (hover: none)`).

## Hover effects (utilities/variants, not JS)
- Lift: `hoverLift` prop on Button/Card (top/right/bottom/left 2–4px).
- Zoom: `hover:scale-[1.03]` on buttons; images inside `Thumbnail` scale 1.06 over 500ms in an `overflow-hidden` frame.
- Hover shadow: `shadow-sm → shadow-lg`.
- All wrapped in `motion-safe:`.

## Count-up — `<CountUp to={1250} duration={1500} prefix="$" suffix="+" decimals={0} />` [C]
Starts when in view (once), `requestAnimationFrame` with ease-out, `Intl.NumberFormat` for locale. Reduced motion → render final value immediately. Final value always in DOM for screen readers (`aria-label`).

## Countdown & auto-hide
`useCountdown(targetDate)` → `{ days, hours, minutes, seconds, done }`, ticks with `setInterval(1000)`, cleaned up, hydration-safe (render placeholder until mounted). `useAutoHide(ms)` for alerts/banners/toasts.

## Header scroll behaviour
See `layouts.md` (`SiteHeader mode`). Uses `useScrollDirection` with rAF throttling and a 10px threshold; transforms with `translateY(-100%)` over `--duration-medium`.

## Page transitions
Not required. App Router keeps layouts mounted; if a fade is wanted use `template.tsx` with a CSS `fade-in` (motion-safe). Do not build an ajax loader.

## Optional library
Only if a screen needs gestures, layout/shared-element animation or exit animations: add `motion` (`motion/react`), lazy-load it in that component, and still honour `useReducedMotion()`.
