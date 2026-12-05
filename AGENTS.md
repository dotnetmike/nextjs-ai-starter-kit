# AGENTS.md — Project Standard (source of truth)

This file is the single source of truth for how AI agents (Cursor, Claude Code, GitHub Copilot) and humans build this project. Tool-specific files (`CLAUDE.md`, `.cursor/rules/*.mdc`, `.github/copilot-instructions.md`) only point here or narrow scope. If anything conflicts, **this file wins**.

Detailed procedures live in skills: `.agents/skills/<name>/SKILL.md` (mirrored to `.cursor/skills`, `.claude/skills`, `.github/skills`).

## Two instruction sets — pick one first

| Situation | Instruction set | Entry skill |
|---|---|---|
| **No app yet** (empty repo, only kit files) | **1. Start a new project** | `start-new-project` → then `connect-supabase-vercel` |
| **App already exists** (any `package.json` with `next`, or `src/`/`app/` code) | **2. Update or maintain an existing project** | `maintain-existing-project` |

How to decide: if `package.json` lists `next` or `src/app`/`app`/`pages` exists, it is set 2 — **never re-scaffold an existing app** (the only exception is finishing a set-1 scaffold you started in this same task). After the first scaffold is merged, all further work uses set 2.

Supporting skills used by both sets:
| Skill | Use when |
|---|---|
| `build-ui-pattern` | Adding/extending a control, container, section, or motion |
| `connect-supabase-vercel` | Linking Vercel, adding Supabase, auth, RLS, preview branches |
| `secure-by-default` | Any change touching input, auth, data, secrets, headers, deps, logging, errors (OWASP Top 10:2025 mapping) |
| `automated-testing` | Writing tests, fixing coverage, editing CI (95% coverage gate) |
| `docs-sync` | **Every code change** — keeping docs 100% in sync, fixing `docs:check` |
| `production-readiness` | Before first production deploy and before every release |

**Three non-negotiables on every change:** (1) secure per §5, (2) tested per §6 with ≥ 95% coverage, (3) documented per §7 in the same commit/PR.

---

## 1. What we are building

Websites and web apps with a calm, uncluttered design language (neutral slate scale, teal default brand colour, generous spacing, low-opacity shadows, subtle eased hover motion), built as **original React components** on modern Next.js. The default look is a placeholder; replace the brand in `tokens.project.css`.

Two product surfaces sharing one design system:

- **Site** (public): marketing, landing, blog, shop, account, portfolio, pricing, contact.
- **Admin** (dashboard): sticky sidebar + sticky header shell, apps (chat, files, kanban, projects, orders, products, customers), auth screens.

Never copy markup, styles or scripts from commercial or third-party themes or templates into a project built with this kit unless you hold a licence that allows it. Build original components from the catalog.

## 2. Stack defaults (change here, nowhere else)

| Concern | Default |
|---|---|
| Framework | **Next.js latest stable 16.x** (`next@latest`, never canary), **App Router only** |
| Rendering | React Server Components by default; `"use client"` only for interaction |
| Language | TypeScript `strict: true` (+ `noUncheckedIndexedAccess`) |
| Styling | Tailwind CSS v4 + CSS-variable design tokens; small in-house component layer using `class-variance-authority` + `tailwind-merge` (`cn()` helper) |
| Accessible primitives | Headless/unstyled (Radix UI primitives) under our own styles, where a primitive needs focus management (dialog, popover, dropdown, tooltip, tabs) |
| Data/Auth/Storage | Supabase (Postgres, Auth, Storage) via `@supabase/supabase-js` + `@supabase/ssr` |
| Hosting | Vercel; Supabase installed via **Vercel Marketplace** integration (env vars synced) |
| Validation | `zod` on every server boundary |
| Forms | Server Actions + zod (`useActionState`); `react-hook-form` + zod resolver for complex client forms |
| Motion | CSS transitions/keyframes + in-house `useInView`/`<Reveal>`; `motion` (Framer Motion) only if a screen needs gesture/layout animation |
| Toasts | `sonner` (styled with our tokens) |
| Icons | `lucide-react` |
| Tests | Vitest + Testing Library + `@vitest/coverage-v8` (unit, **95% gate**), Playwright + axe (e2e), pgTAP (RLS) |
| Lint/format | ESLint (flat config, `eslint-config-next`) + Prettier (+ tailwind plugin) |
| Package manager | **pnpm** (npm acceptable). Lockfile always committed |

### Hard bans — never introduce
- jQuery, any jQuery plugin, AOS, gulp, PHP, Bootstrap CSS or Bootstrap JS, `react-bootstrap`.
- Pages Router (`pages/`), `getServerSideProps`, `getStaticProps`, `next/router`. Use `app/`, `next/navigation`.
- An "ajax page loader" that swaps HTML. App Router client navigation with persistent layouts already does this.
- `@supabase/auth-helpers-nextjs` (deprecated). Use `@supabase/ssr`.
- Inline hex colors / arbitrary shadows in components. Use tokens.
- Global DOM initializers (`document.querySelectorAll('.x').forEach(init)`). Behaviour comes from component props and hooks.

## 3. Architecture

```
src/
  app/
    (site)/            public pages; layout = SiteShell (header + footer)
    (admin)/admin/     dashboard; layout = AdminShell (sidebar + header), auth-guarded
    (auth)/            sign-in, sign-up, reset, 2-step (basic + cover layouts)
    api/               route handlers only when a non-form HTTP endpoint is needed (webhooks, health)
    layout.tsx         root: fonts, tokens, <Toaster/>, theme
    not-found.tsx  error.tsx  global-error.tsx   styled 404/500
    maintenance/       optional maintenance page
  components/
    ui/                primitives (Button, Card, Input, Dialog, ...) — no data fetching
    layout/            shells (SiteHeader, SiteFooter, AdminSidebar, AdminHeader, Section, Container)
    patterns/          composed sections (Hero, FeatureGrid, PricingTable, ProcessSteps, Timeline, Stats)
    motion/            Reveal, CountUp, HoverReveal, useInView, useScrollDirection, usePrefersReducedMotion
  lib/
    env.ts             zod-validated env; import from here, never read process.env elsewhere
    supabase/client.ts browser client (publishable key)
    supabase/server.ts server client (cookies)
    supabase/admin.ts  secret-key client — `import "server-only"`, used rarely
    supabase/proxy.ts  session refresh helper used by src/proxy.ts
    auth.ts            requireUser(), requireRole()
    logger.ts          structured JSON logger
    utils.ts           cn()
  server/
    actions/           Server Actions grouped by domain ("use server")
    queries/           server-only data reads
  styles/
    tokens.core.css    core tokens — do not edit per project
    tokens.project.css project overrides (brand colors, fonts, radius)
    globals.css        Tailwind import + @theme mapping to tokens
  proxy.ts             Next 16 proxy (formerly middleware): Supabase session refresh only
  test/                test setup, stubs, Supabase mock factory
supabase/
  migrations/          all schema changes; never edit prod schema by hand
  seed.sql             fake data only
  tests/               RLS policy tests (pgTAP)
e2e/                   Playwright specs
docs/                  project docs kept in sync with code (see §7)
  architecture.md  components.md  database.md  security.md  testing.md  operations.md
scripts/check-docs.mjs automated docs/code drift check (`pnpm docs:check`)
README.md              setup, commands, env vars
SECURITY.md            vulnerability reporting contact
```

Rules:
1. Server Components fetch data (via `src/server/queries`). Client components receive data as props.
2. Every mutation is a Server Action or route handler that (a) validates input with zod, (b) authenticates with the server Supabase client, (c) authorizes (ownership/role), (d) relies on RLS as the final guard.
3. `ui/` never imports from `server/` or `lib/supabase`. Dependency direction: `app → patterns → layout → ui → lib/utils`.
4. One component per concern per file; variants via cva; export prop types.
5. Heavy widgets (charts, calendar, datatable, maps, rich editors, sliders, galleries, sortable) are added only when a screen needs them, loaded with `next/dynamic` on that route only.
6. Route entry files (`page.tsx`, `layout.tsx`) stay thin — fetch via queries, compose patterns, no branching logic — so logic lives in unit-tested modules.
7. **Architecture and documentation move together.** Any change to folders, dependency direction, route groups, routes, data/auth flow, components, schema, env vars or scripts updates the matching doc in `docs/` or `README.md` in the same change (§7).

## 4. Design system essentials

Full token sheet, component catalog, and motion spec: `.agents/skills/build-ui-pattern/references/`.

- Tokens live in CSS variables (`--color-primary`, `--shadow-md`, `--radius-xl`, ...) mapped into Tailwind `@theme`. Core file is never edited; overrides go in `tokens.project.css` (upgrade-safe).
- Default primary `#0f766e` (teal), body text `#0f172a`, slate neutral scale, border `#e2e8f0`.
- Inter font, headings weight 600, lead weight 400.
- Low-opacity slate shadows, never pure black. Dropdowns/modals use `radius-xl`.
- Roomy controls (≈ .625rem × 1rem padding); focus = primary glow ring.
- Sections: 96px vertical padding desktop, 72px mobile. Header ≈ 72px.
- Behaviour is declarative: a prop (`<SiteHeader mode="overlay reveal">`, `<Reveal effect="fade-up" delay={100}>`, `<Button hoverLift="top">`) turns it on. No per-page JS.
- Always respect `prefers-reduced-motion`; every animation must degrade to none or a simple opacity fade.

## 5. Security (required — not optional)

Every change must meet these standards. Detailed MUST / NEVER / CHECK per category: `secure-by-default` skill (`references/owasp-top10-2025.md`, `references/standards.md`).

| Standard | Edition | Requirement |
|---|---|---|
| OWASP Top 10 | **2025** | Every category addressed for this stack; touched categories listed in each PR |
| OWASP ASVS | **5.0.0** | **Level 2** default for production apps (L1 only for static sites with no auth/data) |
| OWASP Cheat Sheet Series | living | How-to reference when implementing a control |
| OWASP Secure Headers Project | living | Source of the HTTP header set |
| CWE Top 25 | **2025** | Tag findings/tests with CWE IDs |
| OWASP API Security Top 10 | **2023** | Applies to `src/app/api/**` and any JSON endpoints |
| NIST SSDF (SP 800-218) | **v1.1** | Practices only: protected branches, reviews, tests, vuln response |

OWASP Top 10:2025: A01 Broken Access Control · A02 Security Misconfiguration · A03 Software Supply Chain Failures · A04 Cryptographic Failures · A05 Injection · A06 Insecure Design · A07 Authentication Failures · A08 Software or Data Integrity Failures · A09 Security Logging and Alerting Failures · A10 Mishandling of Exceptional Conditions.

Baseline rules (always):
- RLS **enabled on every table** in an exposed schema, with explicit per-operation policies, covered by pgTAP tests. (A01)
- Only `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (and other deliberately public values) reach the browser. `SUPABASE_SECRET_KEY`, `SUPABASE_JWT_SECRET`, `POSTGRES_*` are server-only (`import "server-only"`); the secret client bypasses RLS — webhooks/cron/admin jobs only. (A01, A04)
- Auth checks in server code (`requireUser()` / `requireRole()`), never only in UI or proxy. Use `getUser()` / `getClaims()`; never authorize from `getSession()` alone. Generic auth errors; MFA for admins. (A01, A07)
- zod-validate all input (actions, route handlers, params, search params, webhooks, third-party responses). No raw HTML, no `eval`, no string-built SQL. (A05)
- Security headers in `next.config.ts`: CSP, `frame-ancestors 'none'`, HSTS, Referrer-Policy, Permissions-Policy, nosniff, X-Frame-Options; `poweredByHeader: false`. (A02)
- No secrets in git. `.env*` ignored except `.env.example`. Secrets live in Vercel env. Secret scanning + push protection on. (A04, A03)
- Supply chain: lockfile + `--frozen-lockfile`, `pnpm audit --prod --audit-level=high` in CI, Dependabot, third-party Actions pinned to commit SHAs, least-privilege workflow permissions. (A03)
- Uploads: private buckets, MIME allowlist, size limits, generated paths, signed URLs. (A01, A05)
- Verified webhooks, migrations only via CI, protected `main`. (A08)
- Structured security-event logging without secrets/PII, plus alerting. (A09)
- Fail closed; check every Supabase `error`; generic user messages; error boundaries. (A10)
- Keep Next.js on the **latest patched stable**; apply security releases promptly (one is announced for 15 Dec 2026): `pnpm up next@latest react@latest react-dom@latest`.

## 6. Testing (required — fully automated, ≥ 95% coverage)

Testing is mandatory and runs automatically on every PR. **A change is not done if any test fails or coverage is below 95%.** Detail and templates: `automated-testing` skill.

- **Coverage gate:** Vitest with `@vitest/coverage-v8`, thresholds **lines 95 · statements 95 · functions 95 · branches 95**. `pnpm test:coverage` and CI fail below any of them.
- **Coverage scope:** all owned code in `src/**`. Excluded only: test files and test utilities, generated types (`database.types.ts`, `*.d.ts`), config files, thin Next.js route entry files (`page/layout/template/default/loading.tsx`, `sitemap/robots/manifest`, OG images, `instrumentation`) which are covered by Playwright instead. Never lower thresholds or widen excludes to pass.
- **Layers, all in CI:** Vitest unit/component · Playwright e2e (against a production build, incl. axe a11y and header checks) · pgTAP RLS tests — **required whenever `supabase/migrations` exists**.
- Every Server Action / route handler is tested for: valid, invalid input, unauthenticated, wrong owner/role, and backend error.
- Every motion component has a reduced-motion test.
- CI jobs `verify`, `e2e`, `db` are required status checks on `main`.

## 7. Documentation (required — 100% in sync with code)

**Every code change updates the documentation in the same commit/PR.** A change is not done if the docs describe something the code no longer does, or if the code changed and the docs did not. Detail: `docs-sync` skill.

Docs kept in sync:
| Doc | Covers |
|---|---|
| `README.md` | setup, prerequisites, commands, env vars, deploy |
| `docs/architecture.md` | folder structure, dependency direction, route groups, route inventory, data & auth flow, caching |
| `docs/components.md` | design-system catalog: every component, variants, props, examples |
| `docs/database.md` | migrations, tables, RLS policies, functions, buckets, seed |
| `docs/security.md` | OWASP/ASVS posture, threat notes, public endpoints, CSP origins, accepted risks |
| `docs/testing.md` | how to run tests, coverage gate, exclusions and reasons |
| `docs/operations.md` | environments, deploy, preview branches, logging/alerts, backups, incident & security releases |

Enforcement:
- **Automated (CI-blocking) — `pnpm docs:check`:** env vars ↔ `env.ts`/`.env.example`/README, scripts ↔ `package.json`, routes ↔ `src/app`, components ↔ `src/components`, migrations/tables ↔ `supabase/migrations`, and a change rule: if code changed, including tests, and neither `docs/` nor `README.md` changed, the check fails. There is no waiver.
- **Manual (agent + reviewer):** prose accuracy (behaviour, props tables, flows, policies, runbooks) cannot be proven by a tool. The agent re-reads each affected doc against the diff before finishing; the reviewer checks the PR "Docs" line.
- The kit's own instruction files (`AGENTS.md`, skills, rules) are updated when the standard itself changes.

## 8. Ops

- Vercel preview deployment per PR; production deploys from `main` only.
- Supabase **branching** for previews so preview deployments never touch production data; schema changes only via `supabase/migrations`.
- CI (GitHub Actions) on every PR: install (frozen lockfile) → lint → typecheck → unit tests + 95% coverage gate → docs:check → audit → build → Playwright e2e → pgTAP (when migrations exist). Block merge on failure.
- Structured JSON logs via `lib/logger.ts` (level, msg, requestId, userId; never secrets/PII). Errors reported once at the boundary.
- `error.tsx` per route group, `global-error.tsx`, `not-found.tsx`, optional maintenance page — all styled.
- `/api/health` (liveness) and optional readiness that checks the DB.
- Backups: Supabase PITR/daily backups on prod; migrations reversible or with a written rollback note.

## 9. Maintainability & accessibility

- Tokens over hardcoded values. Document every variant in the component's JSDoc.
- Don't add a dependency or vendor widget until a screen needs it; justify it in the PR.
- WCAG 2.2 AA: keyboard reachable, visible focus, labels for every input, contrast ≥ 4.5:1 text, `aria-*` from primitives, reduced motion.
- Performance: `next/image` with sizes, `next/font` for Inter, lazy heavy widgets, keep client bundles small, Core Web Vitals green.
- Small PRs; conventional commits; docs updated in the same PR (§7).

## 10. Agent working rules

1. Read this file, decide which instruction set applies (new → `start-new-project`; existing → `maintain-existing-project`), and read the relevant skills before acting.
2. Prefer extending an existing primitive over creating a new one; search `src/components` first.
3. For every change: apply `secure-by-default` for the categories touched, write/update tests (`automated-testing`), and update docs (`docs-sync`) **in the same change**.
4. **Definition of done** — do not declare a task done, or open/mark a PR ready, unless all pass:
   `pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm docs:check` (coverage ≥ 95% on lines, statements, functions, branches), plus `pnpm test:e2e` for UI/route changes and `pnpm db:test` for SQL changes. Report the coverage numbers and the docs updated.
5. Never lower coverage thresholds, add coverage ignores, skip tests, or weaken a security control to get green. Fix the code or tests.
6. Never run destructive DB commands against production; never `supabase db push` to prod from a laptop — CI/branching handles it.
7. If a requested change conflicts with this file, say so and propose updating this file (and re-syncing skills) instead of silently diverging.
