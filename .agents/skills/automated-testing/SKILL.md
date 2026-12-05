---
name: automated-testing
description: Set up and maintain fully automated testing with a hard 95% coverage gate (lines, statements, functions, branches) using Vitest + v8 coverage, Testing Library, Playwright e2e in CI, and Supabase pgTAP RLS tests. Use when scaffolding tests, adding any code, fixing a coverage failure, or editing CI.
---

# Automated testing — 95% coverage gate

Testing is **required and fully automated**. A change is **not done** unless `pnpm lint`, `pnpm typecheck`, `pnpm test:coverage` (≥ 95% lines, statements, functions **and** branches), `pnpm test:e2e`, `pnpm docs:check` and — when a database exists — `pnpm db:test` all pass locally and in CI.

Templates: `references/testing-templates.md`.

## Test layers
| Layer | Tool | Runs in CI | Scope |
|---|---|---|---|
| Unit / component | Vitest + Testing Library + jsdom, `@vitest/coverage-v8` | every PR, gated at 95% | `src/**` owned code: ui/layout/patterns/motion components, hooks, lib (env, logger, auth, utils), server actions, server queries, route handlers, proxy |
| End-to-end | Playwright (Chromium; add WebKit/Firefox later if needed) against `next build && next start` | every PR | page flows, route entry files (page/layout), headers, redirects, 404/500, reduced motion, a11y smoke with `@axe-core/playwright` |
| Database | Supabase CLI + pgTAP (`supabase test db`) on a local Supabase started in CI | every PR **once `supabase/migrations` exists — then required** | RLS policies, constraints, functions, triggers, "RLS enabled on all tables" |

## Coverage rules
- Thresholds in `vitest.config.ts`: `lines: 95, statements: 95, functions: 95, branches: 95`. `pnpm test:coverage` exits non-zero below any of them; CI runs it, so the PR fails.
- **Include:** `src/**/*.{ts,tsx}` so untested files count as 0%, not invisible.
- **Exclude (not owned or not unit-testable, covered elsewhere):**
  - tests and test utilities: `**/*.test.{ts,tsx}`, `**/*.spec.{ts,tsx}`, `src/test/**`, `e2e/**`
  - generated code: `src/lib/supabase/database.types.ts`, `**/*.d.ts`
  - config files (outside `src/`): `next.config.ts`, `*.config.*`, `postcss.config.*`, `eslint.config.*`
  - Next.js route entry files that are thin composition and covered by Playwright: `src/app/**/{page,layout,template,default,loading}.tsx`, `src/app/**/{sitemap,robots,manifest}.ts`, `src/app/**/opengraph-image.tsx`, `src/instrumentation*.ts`
  - pure re-export barrels: `**/index.ts` that only re-export
- **Not excluded** (must be unit-tested): `error.tsx`, `not-found.tsx`, `global-error.tsx`, `route.ts` handlers, `proxy.ts`, `actions.ts`, everything in `components/`, `lib/`, `server/`.
- Because route entry files are excluded, they must stay thin: fetch via `src/server/queries`, render patterns, no branching logic. Logic moved out of a page is covered by unit tests.
- Never lower thresholds, add `/* v8 ignore */`, or widen `exclude` to pass the gate. The only allowed ignore is a one-line `/* v8 ignore next */` for a truly unreachable defensive branch, with a comment explaining why — and it must be listed in `docs/testing.md`.
- Coverage is necessary, not sufficient: assertions must check behaviour (roles, text, aria, results, calls), not just render.

## What every change must test
- New/changed component: each variant renders the right classes/aria; keyboard interaction; disabled/loading states; reduced-motion branch for motion components.
- New/changed Server Action or route handler: valid input → success; invalid input → field errors, no write; unauthenticated → rejected; wrong owner/role → rejected; Supabase error → generic message + logged.
- New/changed hook: all state transitions (fake timers for debounce/countdown/auto-hide; mocked IntersectionObserver/matchMedia).
- New table/policy: pgTAP tests for each policy (own vs other user, anon).
- New page/flow: Playwright smoke for the happy path; e2e for protected routes.
- Security categories touched (see `secure-by-default`): the CHECK tests listed there.

## First-scaffold minimum (start-new-project)
1. `ui/`: Button (all variants, `asChild`, loading, icon-only aria), Card, Input/FormField (label wiring, invalid state, `aria-describedby`), Badge, Alert (dismiss), Spinner (status role), Dialog/Modal (open, Esc closes, focus returns, static backdrop), Toaster wrapper.
2. `motion/`: `usePrefersReducedMotion` (both media states), `useInView` (enter/leave, once vs mirror), `Reveal` (renders visible under reduced motion), `useScrollDirection` (up/down/threshold), `CountUp` (final value immediately under reduced motion).
3. `layout/`: SiteHeader mode logic (`sticky` wins over `reveal`; overlay combos), ScrollToTop visibility, AdminShell sidebar collapse.
4. `lib/`: `env.ts` (valid, missing, invalid URL, secret not in client schema), `logger.ts` (levels, redaction), `utils.cn`, `auth.ts` (`requireUser` redirect / pass, `requireRole` deny / allow — Supabase mocked).
5. `app/`: `error.tsx` (reset callback), `not-found.tsx`, `api/health/route.ts`, security headers from `next.config.ts` (`headers()` returns every required header and CSP directive).
6. `proxy.ts` (after Supabase): unauthenticated `/admin` → redirect with `next`; authenticated passes.
7. Playwright: home renders; 404 styled; `/admin` redirects when signed out; response headers present; reduced-motion emulation shows content; axe has no serious/critical violations on home and sign-in.

## Procedure when coverage fails
1. Run `pnpm test:coverage` and open `coverage/index.html` (or read the text summary) to find uncovered lines/branches.
2. Add behavioural tests for the missing branches (usually error paths, unauthorized paths, reduced-motion paths).
3. If code is unreachable, delete it rather than ignore it.
4. Re-run until all four metrics ≥ 95%.

## CI
`.github/workflows/ci.yml` (template) jobs: `verify` (install, lint, typecheck, unit + coverage gate, docs check, audit, build), `e2e` (Playwright against production build, uploads report on failure), `db` (Supabase local + pgTAP, required when migrations exist). Mark all three as **required status checks** on `main` branch protection so a PR cannot merge when tests fail or coverage < 95%.
