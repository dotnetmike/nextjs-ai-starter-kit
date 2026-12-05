---
name: maintain-existing-project
description: Instruction set 2 of 2 (EXISTING project). Update, fix, extend or maintain an app that already exists - read the current code and docs first, never re-scaffold or overwrite working structure, make the smallest change that meets the request, and still meet the full standard (OWASP Top 10:2025 security, automated tests at >= 95% coverage, docs updated in the same change). Also covers bringing an older project up to the standard gradually. Use for every task after the first scaffold.
---

# Maintain an existing project (instruction set 2 of 2)

> Use this whenever the repo already contains an app (`package.json` with `next`, or any `src/`/`app/` code). For an empty repo use `start-new-project` instead.

## Ground rules
1. **Read before you write.** Understand the current code, docs and conventions before changing anything.
2. **Never re-scaffold.** Do not run `create-next-app`, regenerate config, replace folder structures, reformat whole files, or rewrite working modules "to match the kit".
3. **Smallest change that meets the request.** Touch only the files the request needs. Keep existing public APIs, routes, URLs, DB columns and env names unless the request says otherwise.
4. **Same standard on every change:** security (`secure-by-default`), tests at ≥ 95% coverage (`automated-testing`), docs updated in the same change (`docs-sync`). These apply to the code you touch even if the rest of the repo is not yet compliant (see "Legacy projects").
5. **Ask before breaking changes** (schema changes that drop/rename, route changes, dependency major upgrades, auth changes) — explain impact and rollback.

## Procedure for each request
### 1. Orient (read-only)
- Read `AGENTS.md`, `README.md`, `docs/architecture.md`, and the docs for the area you will touch (`docs/components.md`, `docs/database.md`, `docs/security.md`).
- Inspect `package.json` (Next/React versions, scripts, package manager, test tooling), `tsconfig.json`, `next.config.*`, `src/lib/env.ts`, CI workflows.
- Find the code involved: search for the route, component, action, table. Read the existing tests for it.
- Run the baseline: `pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm docs:check` (use whatever scripts exist). Record what already fails — **do not** "fix" unrelated failures silently; report them.

### 2. Plan (short, before editing)
Write a 3–8 line plan: files to change, components/primitives reused, OWASP categories touched, tests to add/update, docs to update, migration needed (y/n). If the request conflicts with AGENTS.md or existing architecture, say so and propose options.

### 3. Change
- Follow existing patterns in the codebase when they don't conflict with AGENTS.md hard bans (no jQuery/Bootstrap/Pages Router additions, no secrets client-side, no RLS bypass).
- Reuse existing primitives/tokens (`build-ui-pattern`). Extend with a variant before creating a new component.
- DB changes: new migration file only (`supabase migration new …`); never edit applied migrations; RLS + pgTAP tests for new tables/policies (`connect-supabase-vercel`).
- New dependency only if needed; justify it (A03).

### 4. Test (≥ 95% gate)
- Add/update tests for every changed behaviour, including invalid input, unauthorized, error and reduced-motion branches.
- Update tests that assert old behaviour **only** when the behaviour was intentionally changed — say so in the summary.
- `pnpm test:coverage` must show ≥ 95% lines, statements, functions and branches. Run `pnpm test:e2e` for UI/route changes, `pnpm db:test` for SQL changes.

### 5. Document (same change)
- Update every doc the change affects (`docs-sync` table): README (commands, env), architecture (routes, flows), components (variants/props), database (migrations, tables, policies), security (threat notes, CSP origins), testing, operations.
- Delete or correct statements the change made stale. Run `pnpm docs:check`.
- If the kit standard itself must change (new default, new rule), propose an `AGENTS.md`/skill update and re-sync the four skill copies.

### 6. Verify and report
Run `pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm docs:check` (+ e2e/db as relevant). Report: what changed (files), OWASP categories touched and how addressed, coverage numbers, docs updated, pre-existing failures you did not fix, follow-ups.

## Legacy projects — bringing an older app up to the standard gradually
For a repo that predates this kit (e.g. Pages Router, no tests, no RLS, jQuery leftovers, Bootstrap CSS, no docs):

### Step A — Audit (read-only, one PR with only a report)
Produce `docs/standard-gap-report.md` using `references/gap-audit.md`: each standard area → current state → gap → risk (High/Med/Low) → proposed step → size (S/M/L). Security gaps that are exploitable (missing RLS, secrets in client, unauthenticated mutations) are **High** and go first.

### Step B — Put the safety net in first (small PRs, in this order)
1. **CI baseline:** add CI that runs whatever exists (lint, typecheck, build). Don't break the build on day one.
2. **Critical security fixes:** RLS on exposed tables, move secrets server-only, add server-side auth checks to mutations, security headers. Each with tests.
3. **Test tooling:** add Vitest + coverage-v8 and Playwright smoke. Use a **ratchet** for coverage:
   - Set thresholds to the current measured values (rounded down) so CI passes, and enable `thresholds.autoUpdate` *or* raise them manually in each PR — they may only go up.
   - **Changed code must meet 95% immediately**: enforce per-file thresholds for files touched in the PR (e.g. a `coverage.thresholds` glob entry for new folders, or a CI step that checks changed files in `coverage-summary.json` ≥ 95).
   - Global target: 95% on all four metrics. Record the current number and target date in `docs/testing.md`.
4. **Docs skeleton + docs:check:** add `docs/*` with marker blocks and `scripts/check-docs.mjs`; fill inventories (env, scripts, routes, components, migrations). From this PR on, the change rule applies.
5. **Env validation:** add `src/lib/env.ts` and migrate `process.env` reads module by module.

### Step C — Migrate incrementally (only when touching an area, or as planned steps)
- **Pages Router → App Router:** both can coexist; move one route at a time into `src/app`, delete the old `pages/` file in the same PR, keep URLs identical, add e2e for each moved route.
- **jQuery / Bootstrap JS / AOS → React:** replace one widget at a time with the catalog component (`build-ui-pattern`); remove the script include when the last usage is gone.
- **Bootstrap CSS → tokens + Tailwind:** introduce `tokens.core.css`/`tokens.project.css` first, map existing brand values, then convert component by component; remove Bootstrap CSS only when no class depends on it.
- **Auth helpers → `@supabase/ssr`:** swap clients behind the same `lib/supabase/*` interface, add `proxy.ts`, then remove the old package.
- **Next.js upgrades:** one major at a time with the official codemods (`pnpm dlx @next/codemod@latest upgrade latest`), full test + e2e run, separate PR.

### Rules for legacy work
- Never mix a migration step with a feature change in one PR.
- Never rewrite a module that works just to match style; migrate when you need to touch it or when the gap report schedules it.
- Each step leaves the app deployable and green.
- Update `docs/standard-gap-report.md` as gaps close.
