---
name: production-readiness
description: Release gate checklist - OWASP Top 10:2025 category-by-category review, ASVS 5.0.0 L2 spot checks, 95% coverage gate, code/docs sync, security headers, secrets, RLS, auth, logging, error boundaries, CI, migrations/backups, accessibility and performance. Use before the first production deploy, before each release, or when asked "is this ready for prod?".
---

# Production readiness gate

Run every check. For each item report **PASS / FAIL / N/A** with evidence (command output, file path, or screenshot note). Any FAIL in sections 1–4 blocks release. Fix or open a tracked issue with an owner for the rest.

## 0. Automated sweep (run first)
```bash
pnpm install --frozen-lockfile
pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm docs:check && pnpm build && pnpm test:e2e
pnpm audit --prod --audit-level=high
pnpm view next version && pnpm ls next # on latest patched stable 16.x?
pnpm supabase db reset && pnpm supabase test db
git ls-files | grep -E '(^|/)\.env' | grep -v '\.env\.example$'   # must print nothing
grep -rE "sb_secret|SUPABASE_SECRET_KEY|SERVICE_ROLE" .next/static || echo "no secrets in client bundle"
grep -rEn "jquery|from ['\"]bootstrap|aos['\"]|next/router|getServerSideProps" src || echo "no banned deps"
```

## 0b. Quality gates (blocking)
- [ ] Coverage ≥ 95% for **lines, statements, functions and branches** (paste the `pnpm test:coverage` summary). Thresholds in `vitest.config.ts` are 95/95/95/95 and `coverage.exclude` matches `docs/testing.md` (no unexplained excludes or `v8 ignore`).
- [ ] Playwright e2e green in CI against a production build (incl. axe and header checks).
- [ ] pgTAP RLS tests green in CI (required when `supabase/migrations` exists).
- [ ] `verify`, `e2e`, `db` are required status checks on `main`.
- [ ] **Code/docs sync:** `pnpm docs:check` passes (env, scripts, routes, components, migrations/tables, change rule). Manual: README setup works from a clean clone; `docs/architecture.md` data/auth flow, `docs/components.md` props, `docs/database.md` policies, `docs/security.md`, `docs/operations.md` re-read against current code — no stale statements.

## 0c. OWASP Top 10:2025 review (blocking)
For each category, confirm the CHECK items in `secure-by-default/references/owasp-top10-2025.md` and record evidence.
| ID | Category | Status | Evidence |
|---|---|---|---|
| A01:2025 | Broken Access Control | | RLS query = 0 rows; pgTAP; unauthorized tests per action |
| A02:2025 | Security Misconfiguration | | header test + curl; advisors clean; no debug/source maps |
| A03:2025 | Software Supply Chain Failures | | audit clean; Dependabot on; actions SHA-pinned; lockfile frozen |
| A04:2025 | Cryptographic Failures | | no secrets in bundle/git; HSTS; Supabase Auth only |
| A05:2025 | Injection | | zod on every input; `react/no-danger`; invalid-payload tests |
| A06:2025 | Insecure Design | | threat notes in docs/security.md; rate limits; abuse-case tests |
| A07:2025 | Authentication Failures | | getUser/getClaims; generic errors; MFA for admins; guard tests |
| A08:2025 | Software or Data Integrity Failures | | webhook signature tests; migrations via CI; branch protection |
| A09:2025 | Security Logging and Alerting Failures | | security events logged; redaction test; alert test-fired |
| A10:2025 | Mishandling of Exceptional Conditions | | fail-closed tests; error pages generic; Supabase errors handled |
Also: ASVS 5.0.0 Level 2 spot check of authentication, session management, access control, validation and error handling chapters; OWASP API Security Top 10 (2023) for any `src/app/api/**` endpoints.

## 1. Secrets & config
- [ ] No secrets in git history (`git log -p | grep -i secret` spot check; use gitleaks if available).
- [ ] Only `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL` (and other intentionally public values) are `NEXT_PUBLIC_*`.
- [ ] `src/lib/env.ts` validates all vars; build fails on missing ones.
- [ ] Production, Preview, Development env scopes set correctly in Vercel; previews point to Supabase preview branches, not prod.
- [ ] `admin.ts` imports `server-only`; secret key used only in webhooks/cron/admin after role check.

## 2. Auth & authorization
- [ ] Every `(admin)` layout/page and every mutating Server Action / route handler calls `requireUser()`/`requireRole()` server-side.
- [ ] No authorization decision relies on `getSession()` alone or on client state.
- [ ] Auth redirect allowlist: prod domain, localhost, preview wildcard only. `next` params are validated relative paths.
- [ ] Email confirmation on; password min length ≥ 8 with leaked-password protection if available; rate limits reviewed; MFA available for admins.
- [ ] Auth errors are generic (no user enumeration).

## 3. Database & RLS
- [ ] RLS enabled on every table in exposed schemas (query in connect-supabase-vercel/references/rls.md returns 0 rows).
- [ ] Each table has explicit per-operation policies and pgTAP tests; anon cannot write.
- [ ] Supabase Security Advisor and Performance Advisor: no errors.
- [ ] All schema changes are in `supabase/migrations`; prod schema matches (`supabase db diff --linked` empty).
- [ ] Backups/PITR enabled on prod plan; restore procedure documented; destructive migrations have rollback notes.
- [ ] Storage buckets private unless intentionally public; size + MIME limits; signed URLs.

## 4. Input & output safety
- [ ] zod validates every Server Action, route handler, search param and webhook body (webhooks verify signatures).
- [ ] No `dangerouslySetInnerHTML` with untrusted content (or sanitized with a vetted sanitizer).
- [ ] Uploads re-validated server-side (type, size), filenames generated server-side.
- [ ] Abuse-prone endpoints (contact, auth, suggest) rate-limited (Vercel Firewall/WAF rules or an edge rate limiter).

## 5. HTTP security headers
Check with `curl -sI https://<deployment>`:
- [ ] `Content-Security-Policy` present, `frame-ancestors 'none'`, `object-src 'none'`, no wildcard script sources.
- [ ] `Strict-Transport-Security`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`, `X-Frame-Options: DENY`.
- [ ] `x-powered-by` absent.

## 6. Reliability & ops
- [ ] CI required on `main`: lint, typecheck, test:coverage (95%), docs:check, audit, build, e2e, db tests (when migrations exist).
- [ ] Vercel preview per PR; production deploys only from `main`; Instant Rollback known.
- [ ] `error.tsx` in each route group, `global-error.tsx`, `not-found.tsx`, maintenance page — all styled and tested once.
- [ ] Structured JSON logs (`lib/logger.ts`), no secrets/PII; Vercel log drain or observability configured; error tracking (e.g. Sentry) optional but decided.
- [ ] `/api/health` returns 200; readiness check if a monitor needs it; uptime monitor set.
- [ ] Dependabot/Renovate enabled; process to apply Next.js security releases within 48h (note: a Next.js security release is announced for 15 Dec 2026 — upgrade when it ships).

## 7. Accessibility (WCAG 2.2 AA)
- [ ] Keyboard-only walkthrough of header nav, mega menu, modals, drawer, forms, admin sidebar: reachable, logical order, Esc closes overlays, focus returns.
- [ ] Visible focus on every interactive element.
- [ ] Every input has a label; errors linked via `aria-describedby` and announced.
- [ ] Text contrast ≥ 4.5:1 (check gray-600 on white and on gray-100; tonal button text).
- [ ] Reduced motion emulation: no reveals/parallax/count-up animation; content fully visible.
- [ ] Skip link, landmarks, one `h1` per page, `lang` on `<html>`, alt text on images.
- [ ] Automated: axe/Lighthouse a11y ≥ 95 on key pages (optionally `@axe-core/playwright` in e2e).

## 8. Performance & SEO
- [ ] Lighthouse (mobile) on home + one heavy page: Performance ≥ 90, LCP < 2.5s, CLS < 0.1, INP < 200ms.
- [ ] `next/image` with `sizes`; `priority` only on LCP image; `next/font` for Inter.
- [ ] Heavy widgets only via `next/dynamic` on their routes; check bundle with `pnpm build` output.
- [ ] Metadata API: titles, descriptions, Open Graph; `sitemap.ts`, `robots.ts` (block `/admin`).
- [ ] Caching intent explicit for data reads (static vs dynamic, `revalidate`/tags).

## 9. Legal & product
- [ ] Cookie consent banner gates non-essential cookies/analytics; privacy and terms pages linked in footer.
- [ ] Custom domain + HTTPS; Supabase Auth Site URL set to the domain; email templates branded.

## Output
Produce a table: section · item · status · evidence/fix. Sections 0b, 0c and 1–4 are blocking. End with **GO / NO-GO**, the coverage numbers, and the blocking items.
