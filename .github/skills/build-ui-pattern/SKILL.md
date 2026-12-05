---
name: build-ui-pattern
description: Add or extend a control, container, layout shell, section pattern, or motion behaviour as an original React component using design tokens, cva variants and existing primitives. Use for any UI work - buttons, cards, forms, overlays, navigation, headers/footers, admin shell, scroll/hover/entrance animations.
---

# Build a UI pattern

References (read the ones you need):
- `references/tokens.md` — the token sheet (`tokens.core.css`) and how to override.
- `references/components.md` — component catalog: names, props, variants, look.
- `references/motion.md` — motion primitives, hooks, timings, reduced motion.
- `references/layouts.md` — site header/footer modes, admin shell, sections, auth layouts.

## Procedure

1. **Locate.** Search `src/components/{ui,layout,patterns,motion}` for an existing component. If one exists, extend it with a variant/prop. Only create a new file when the concern is genuinely new.
2. **Classify.** `ui/` = primitive, no data, no business logic. `layout/` = shells and containers. `patterns/` = composed sections (may take data as props). `motion/` = hooks and wrappers. Data fetching never happens in these folders; pages fetch and pass props.
3. **Spec from the catalog.** Use the names, props and variants in `components.md`. If the catalog lacks it, design the API in the same style (string-union variant props, `size`, `tone`, boolean modifiers) and add it to the catalog in the same PR.
4. **Server vs client.** Keep it a Server Component unless it needs state, effects, refs, or event handlers. If only a small part is interactive, split out a tiny client child.
5. **Implement.**
   - Styles: Tailwind utilities that reference tokens (`bg-primary`, `text-gray-700`, `shadow-md`, `rounded-xl`, `duration-200`, `ease-spring`). No inline hex, no arbitrary `shadow-[...]` unless it is a new token added to `tokens.core.css`.
   - Variants: `cva()` with `defaultVariants`; merge with `cn()`; forward `className` and `ref`; spread rest props onto the root; support `asChild` (Radix Slot) for link-buttons.
   - Accessibility: overlays/menus/tabs/tooltips wrap Radix primitives (focus trap, Esc, roving focus, aria). Icon-only buttons require `aria-label`. Inputs always have a `<Label>`. Visible focus ring.
   - Motion: use `<Reveal>`, `<HoverReveal>`, `<CountUp>`, `hoverLift`, or token transitions. Wrap non-essential motion in `motion-safe:` or check `usePrefersReducedMotion()`.
   - Heavy widget? Put it behind `next/dynamic(() => import(...), { ssr: false, loading: <Skeleton/> })` in the route that uses it. Add the dependency only now.
6. **Document (same change).** JSDoc on the component listing variants and an example; export the props type; add/update its entry in the project's `docs/components.md` (inside `<!-- docs:components -->`) and remove stale variants (`docs-sync`).
7. **Test (95% gate).** Vitest + Testing Library tests for behaviour: every variant, keyboard interaction, aria labels, disabled/loading, and the reduced-motion branch (`automated-testing`). Snapshot tests are not enough. Interactive components that accept URLs or HTML follow `secure-by-default` A05.
8. **Verify.** `pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm docs:check` (coverage ≥ 95% on all four metrics). Check keyboard-only use and reduced-motion emulation; `pnpm test:e2e` if a page changed.

## Never
- Copy markup, styles or scripts from commercial or third-party themes. Build from the descriptions here in original code.
- Add Bootstrap, jQuery, AOS, or class-triggered global initializers.
- Build an ajax HTML page loader — App Router `<Link>` and persistent layouts already provide it.
- Hardcode colors, shadows, radii or durations.
