---
name: start-new-project
description: Instruction set 1 of 2 (NEW project). Scaffold a new production-grade Next.js (latest stable 16.x, App Router, TypeScript strict, Tailwind v4) project with original design tokens, site/admin/auth shells, OWASP Top 10:2025 security baseline, fully automated tests with a 95% coverage gate, and synced documentation from day one. Use ONLY when there is no app yet. For an existing project use maintain-existing-project instead.
---

# Start a new project (instruction set 1 of 2)

> Use this only when the repo has no app yet (no `package.json` with `next`, no `src/app`). If an app already exists, **stop** and use `maintain-existing-project` — never re-scaffold over working code.

Goal: a clean, buildable repo that follows `AGENTS.md` from the first commit — tokens, shells, error pages, env validation, security headers, lint, tests at ≥ 95% coverage, e2e, CI, and docs that pass `pnpm docs:check` — with no Supabase wiring yet (that is `connect-supabase-vercel`).

Skills used along the way: `build-ui-pattern` (UI), `secure-by-default` (security), `automated-testing` (tests + CI), `docs-sync` (docs).

Templates for every file referenced below: `references/templates.md`.

## 0. Confirm inputs (ask once, then proceed with defaults)
- Project name (kebab-case) and display name.
- Brand overrides? (default primary `#0f766e`, font Inter)
- Include admin shell in first scaffold? (default **yes**, behind auth guard stub)
- Package manager (default **pnpm**).

Commit the copied kit files first (`git init && git add -A && git commit -m "chore: add ai kit"`) so later steps can prove they were not overwritten.

## 1. Create the app
Always latest **stable** — never canary/rc. The kit files are already in the repo root, so scaffold into a temporary folder and move the app up without overwriting kit files:
```bash
pnpm dlx create-next-app@latest .scaffold-tmp --ts --tailwind --eslint --app --src-dir \
  --import-alias "@/*" --use-pnpm --yes
# move app files to the root; keep the kit's AGENTS.md, CLAUDE.md, README.md and dot-folders
rsync -a --ignore-existing .scaffold-tmp/ ./ && rm -rf .scaffold-tmp
pnpm install
pnpm view next version          # must be 16.x stable; record it in README
```
(On Windows without rsync, ask the agent to move files with PowerShell, skipping names that already exist.) If create-next-app generated its own `AGENTS.md`/`CLAUDE.md`, the kit's versions win; merge nothing from them without asking. If the CLI prompts or flags changed, choose: TypeScript, ESLint, Tailwind, `src/`, App Router, Turbopack default, alias `@/*`.

Verify: `package.json` has `next` 16.x, no `pages/` directory exists, kit files are unchanged (`git diff --stat` on them is empty).

## 2. Harden TypeScript
In `tsconfig.json` set `"strict": true`, `"noUncheckedIndexedAccess": true`, `"noImplicitOverride": true`, `"forceConsistentCasingInFileNames": true`.

## 3. Install the base layer
```bash
pnpm add class-variance-authority clsx tailwind-merge zod lucide-react sonner server-only \
  @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-popover \
  @radix-ui/react-tooltip @radix-ui/react-tabs @radix-ui/react-switch @radix-ui/react-checkbox \
  @radix-ui/react-slot
pnpm add -D vitest @vitest/coverage-v8 @vitejs/plugin-react jsdom @testing-library/react \
  @testing-library/jest-dom @testing-library/user-event @playwright/test @axe-core/playwright \
  prettier prettier-plugin-tailwindcss
pnpm exec playwright install --with-deps chromium
```
Do **not** install bootstrap, jquery, aos, react-bootstrap, gulp.

## 4. Create the folder structure
Exactly as in AGENTS.md §3. Create empty `index`-less folders with a `.gitkeep` where needed. Delete the create-next-app demo content in `page.tsx` and its SVGs.

## 5. Design tokens
- `src/styles/tokens.core.css` — full token sheet from `build-ui-pattern/references/tokens.md` (do not edit per project).
- `src/styles/tokens.project.css` — empty override layer with commented examples; apply brand overrides from step 0 here.
- `src/app/globals.css` — import Tailwind, both token files, `@theme inline` mapping, base typography, reduced-motion reset (template in references).
- `src/lib/utils.ts` — `cn()`.
- Load Inter with `next/font/google` in root layout and expose `--font-sans`.

## 6. Primitives and shells (minimum set)
Build with `build-ui-pattern` rules:
- `ui/`: Button, Card (+Header/Body/Footer), Input, Label, FormField, Badge, Alert, Spinner, Dialog, Toaster wrapper.
- `motion/`: `usePrefersReducedMotion`, `useInView`, `Reveal`, `useScrollDirection`.
- `layout/`: Container, Section, SiteHeader (`mode` prop), SiteFooter (`tone` prop), ScrollToTop, AdminShell (AdminSidebar + AdminHeader, both sticky).
- Route groups: `(site)/layout.tsx` (SiteShell), `(site)/page.tsx` (hero + feature grid demo using Reveal), `(admin)/admin/layout.tsx` (AdminShell + `requireUser()` stub that redirects to `/sign-in`), `(admin)/admin/page.tsx` (stat cards with CountUp), `(auth)/sign-in/page.tsx` (cover layout).
- Error pages: `not-found.tsx` (404), `error.tsx` in each route group, `global-error.tsx` (500), `maintenance/page.tsx`.

## 7. Config and env
- `src/lib/env.ts` — zod schema (template). Import it in `next.config.ts` so builds fail fast on missing env.
- `.env.example` — every variable, no real values.
- `.gitignore` — ensure `.env*` ignored and `!.env.example`.
- `next.config.ts` — security headers (template), `poweredByHeader: false`, `images.remotePatterns` empty by default.
- `src/lib/logger.ts` — JSON logger (template).
- `src/app/api/health/route.ts` — liveness `{ status: "ok" }`.
- `SECURITY.md` — how to report a vulnerability (contact email to confirm with the project owner).
- `.github/dependabot.yml` (npm + github-actions) — template in `automated-testing/references/testing-templates.md`.
- ESLint security rules: `react/no-danger: error`, `no-eval`, `no-implied-eval`, `no-new-func`.
- Apply the `secure-by-default` baseline (A02 headers, A03 supply chain, A04 secrets, A10 fail-closed) and write `docs/security.md` with the OWASP Top 10:2025 posture and ASVS 5.0.0 Level 2 target.

## 8. Automated tests and CI (95% gate)
Follow `automated-testing` exactly (templates in its `references/testing-templates.md`):
- `vitest.config.ts` with v8 coverage, include `src/**`, the documented excludes, thresholds **95 / 95 / 95 / 95** (lines, statements, functions, branches); `src/test/setup.ts`, stubs, Supabase mock factory.
- `playwright.config.ts` + `e2e/smoke.spec.ts` (home, 404, `/admin` redirect, headers, reduced motion, axe).
- Write the **first-scaffold minimum** tests listed in the skill (primitives, motion + reduced motion, header mode logic, env, logger, auth guards, error/not-found, health route, security headers). Not just one Button test.
- `package.json` scripts: `dev`, `build`, `start`, `lint` (`eslint .`), `typecheck` (`tsc --noEmit`), `test`, `test:watch`, `test:coverage`, `test:e2e`, `docs:check`, `verify`, `format`.
- `.github/workflows/ci.yml` with `verify`, `e2e`, `db` jobs; third-party actions pinned to commit SHAs.
- `.prettierrc` with tailwind plugin. `.nvmrc` with current Node LTS (≥ 20.9, Next 16 minimum).

## 8b. Documentation from day one
Follow `docs-sync`:
- Copy `docs-sync/references/check-docs.mjs` to `scripts/check-docs.mjs`.
- Move the kit's `README.md` to `docs/ai-kit.md` (it describes the kit, not the app) and the kit's `LICENSE` to `docs/ai-kit-LICENSE` (keep it: the MIT notice must stay with the kit files; choose the app's own licence separately), then create the project `README.md` (setup, commands block, env block, deploy), `docs/architecture.md` (structure, dependency direction, route groups, route inventory, data/auth flow), `docs/components.md` (every component file + variants), `docs/security.md`, `docs/testing.md` (gate + exclusions), `docs/operations.md`, using `docs-sync/references/doc-templates.md`. `docs/database.md` is created by `connect-supabase-vercel`.
- `.github/pull_request_template.md` with the OWASP, Docs and checklist sections.

## 9. Verify (must all pass)
```bash
pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm docs:check && pnpm build && pnpm test:e2e
```
Coverage must be ≥ 95% on all four metrics. Report the numbers.
Then `pnpm dev` and spot-check `/`, `/admin` (redirects), `/sign-in`, `/does-not-exist` (styled 404), and reduced-motion in DevTools rendering emulation.

## 10. Commit
`git init` (if needed), commit as `chore: scaffold from nextjs-ai-starter-kit`. Push to GitHub and enable branch protection on `main` requiring `verify` and `e2e` (and `db` once migrations exist). Next step: `connect-supabase-vercel`. After this first scaffold, all further work follows `maintain-existing-project`.
