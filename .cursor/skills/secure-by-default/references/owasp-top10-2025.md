# OWASP Top 10:2025 — stack mapping

Edition: **OWASP Top 10:2025** (current published release per owasp.org/www-project-top-ten, verified 4 Dec 2026; previous edition 2021). Source: https://owasp.org/Top10/2025/
Stack: Next.js 16 App Router · TypeScript strict · Supabase (`@supabase/ssr`, Postgres RLS, Auth, Storage) · Vercel.

Each category: **MUST** (what the agent does), **NEVER** (forbidden), **CHECK** (how it is verified — automated where possible). Related CWE IDs from the 2025 CWE Top 25 are noted where useful.

---

## A01:2025 – Broken Access Control
CWE-862 Missing Authorization, CWE-863 Incorrect Authorization, CWE-639 Authorization Bypass Through User-Controlled Key, CWE-352 CSRF, CWE-918 SSRF, CWE-22 Path Traversal, CWE-284.

**MUST**
- Enable RLS on every table in an exposed schema with explicit per-operation policies (`select/insert/update/delete`), scoped to `(select auth.uid())` or a role claim.
- Call `requireUser()` / `requireRole()` at the top of every protected layout, page, Server Action and route handler. Authorization lives in server code; proxy redirects are UX only.
- Filter by ownership explicitly in queries (`.eq("owner_id", user.id)`) in addition to RLS (defence in depth).
- Deny by default: new routes under `(admin)` are protected by the layout; new API routes start with an auth check unless documented as public in `docs/security.md`.
- Use Server Actions for mutations (Next.js checks Origin vs Host for CSRF). For route handlers that mutate with cookies, verify `Origin`/`Sec-Fetch-Site` and use `SameSite=Lax` cookies (Supabase default).
- Server-side fetches to user-supplied URLs: allowlist hosts, block private/link-local IPs, no redirects follow to internal hosts (SSRF).
- Storage paths are generated server-side under `<auth.uid()>/…`; never build paths from raw user input (path traversal).
- `robots.ts` disallows `/admin`, but never rely on it for protection.

**NEVER**
- Use the secret/service-role client on a user request path to "get around" RLS.
- Trust IDs, roles or prices sent from the client; never authorize from hidden fields or client state.
- Expose `USING (true)` policies on user data, or grant write to `anon`.
- Return another user's record because an ID was guessable.

**CHECK**
- pgTAP: user B cannot select/update/delete user A's rows; anon cannot write (`supabase/tests/*.test.sql`).
- SQL gate in CI: `select tablename from pg_tables where schemaname='public' and rowsecurity=false` returns 0 rows.
- Vitest: every Server Action/route handler has an "unauthenticated → rejected" and "wrong owner/role → rejected" test.
- Playwright: signed-out `/admin` redirects to `/sign-in`.

## A02:2025 – Security Misconfiguration
CWE-200 Exposure of Sensitive Information, CWE-16-class config issues.

**MUST**
- Set headers in `next.config.ts` per OWASP Secure Headers: CSP (`default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`), HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `X-Frame-Options: DENY`; `poweredByHeader: false`.
- Validate all env with `src/lib/env.ts`; build fails on missing/invalid values.
- Keep buckets private by default; Supabase Auth redirect allowlist limited to prod domain, localhost, preview wildcard.
- Keep Supabase Security Advisor and Performance Advisor at zero errors.
- Keep Next.js on the latest patched stable 16.x; apply security releases (one announced for 15 Dec 2026) promptly.
- Remove unused routes, demo pages, sample data, default accounts.

**NEVER**
- Ship `productionBrowserSourceMaps: true`, verbose error pages, or debug endpoints in production.
- Widen CSP with `*`, `'unsafe-eval'` in production, or add origins without a comment and a `docs/security.md` entry.
- Disable RLS "temporarily", or make a bucket public to fix a bug.

**CHECK**
- Vitest: `next.config.ts` headers test asserts every required header and CSP directive (template in automated-testing).
- Playwright: response headers on `/` include CSP, HSTS (prod), nosniff, no `x-powered-by`.
- Release gate: `curl -sI https://<deployment>` reviewed; Supabase advisors screenshot/notes.

## A03:2025 – Software Supply Chain Failures
**MUST**
- Commit the lockfile; CI installs with `pnpm install --frozen-lockfile`.
- Run `pnpm audit --prod --audit-level=high` in CI; fix or document (with expiry) every high/critical.
- Enable Dependabot (npm + github-actions) and GitHub secret scanning with push protection.
- Pin third-party GitHub Actions to a full commit SHA (with a `# vX` comment); least-privilege `permissions:` in workflows (`contents: read` default).
- Add a dependency only when a screen needs it; prefer well-maintained packages with many users; check the package name for typosquats; review install scripts.
- Use `pnpm` settings that limit install scripts (`onlyBuiltDependencies` allowlist in `pnpm-workspace.yaml`/`package.json`).

**NEVER**
- Install from git URLs, tarballs or unknown registries without approval.
- Use `curl | sh` in CI, or `pull_request_target` workflows that check out PR code with secrets.
- Add jQuery/Bootstrap/AOS or other banned packages.

**CHECK**
- CI `audit` step fails on high/critical; Dependabot PRs green.
- Workflow lint (e.g. `zizmor` or `actionlint`) optional; release gate confirms SHA pinning.

## A04:2025 – Cryptographic Failures
CWE-319/327-class issues.

**MUST**
- HTTPS everywhere (Vercel default) + HSTS; `upgrade-insecure-requests` in CSP.
- Passwords, sessions, tokens: Supabase Auth only. Cookies set by `@supabase/ssr` (HttpOnly where applicable, Secure, SameSite=Lax).
- Secrets (`SUPABASE_SECRET_KEY`, `SUPABASE_JWT_SECRET`, `POSTGRES_*`) stay server-only in Vercel env; rotate on suspicion (create new → deploy → revoke old).
- Use Web Crypto (`crypto.randomUUID`, `crypto.getRandomValues`) for tokens; `crypto.timingSafeEqual` for signature comparison.
- Use signed URLs with short expiry for private files.

**NEVER**
- Implement custom hashing/encryption, use `Math.random()` for anything security-relevant, or store secrets in `NEXT_PUBLIC_*`, localStorage, or the repo.
- Log tokens, keys, cookies or passwords.

**CHECK**
- CI/gate: `grep -rE "sb_secret|SUPABASE_SECRET_KEY|SERVICE_ROLE" .next/static` finds nothing.
- Vitest: `env.ts` test proves secret vars are absent from the client schema; logger redaction test.

## A05:2025 – Injection
CWE-79 XSS, CWE-89 SQL Injection, CWE-94 Code Injection, CWE-78/77 Command Injection, CWE-20 Improper Input Validation, CWE-434 Unrestricted Upload.

**MUST**
- Parse every external input with zod at the server boundary: `FormData`, JSON bodies, route params, `searchParams`, headers used for logic, webhook payloads. Use `.strict()` objects, length limits, enums.
- Query via supabase-js builders or RPC with typed params; in SQL functions use parameters, `format('%I', …)` for identifiers, `security invoker` unless definer is required (then `set search_path = ''`).
- Rely on React's escaping. If rich HTML is unavoidable, sanitize with a vetted sanitizer (e.g. DOMPurify/`isomorphic-dompurify`) and keep CSP strict.
- Uploads: allowlist MIME + extension, check magic bytes server-side for risky types, enforce size, store under generated names, serve with `Content-Disposition` where relevant.
- Validate URLs (`z.string().url()` + protocol allowlist `https:`) before rendering in `href`/`src` to block `javascript:`.

**NEVER**
- `dangerouslySetInnerHTML` with unsanitized input; `eval`, `new Function`, `child_process` with user input; string-built SQL; `.or()`/`.filter()` strings concatenated from raw user input.

**CHECK**
- Vitest: invalid/oversized/malicious payloads rejected for each action (field errors returned, nothing written).
- ESLint: `react/no-danger` (error), `no-eval`, `no-implied-eval`, `no-new-func`.
- Upload tests for wrong type and oversize.

## A06:2025 – Insecure Design
CWE-770 Allocation of Resources Without Limits.

**MUST**
- For every feature with auth, money, PII, uploads or admin power, add a short threat note to `docs/security.md`: assets, actors, abuse cases, controls (STRIDE-lite).
- Rate-limit abuse-prone endpoints (sign-in, sign-up, reset, contact, search-suggest, uploads) via Vercel Firewall rules or an edge rate limiter; Supabase Auth rate limits reviewed.
- Least privilege: roles (`member/editor/admin`), separate admin actions, confirm dialogs + server re-check for destructive operations.
- Limit pagination sizes, query complexity, upload counts, request body size.
- Business rules (prices, quotas, state transitions) enforced on the server/DB (constraints, checks, triggers), not in UI.

**NEVER**
- Design flows where the client decides price, role, or state transition.
- Ship an unlimited list/export endpoint.

**CHECK**
- Tests for abuse cases written from the threat note (e.g. limit exceeded → 429/error; invalid state transition rejected).
- PR description lists threats considered for new features.

## A07:2025 – Authentication Failures
CWE-306 Missing Authentication for Critical Function.

**MUST**
- Use Supabase Auth via `@supabase/ssr`; session refresh in `src/proxy.ts`; verify on server with `supabase.auth.getUser()` or `getClaims()`.
- Generic auth error messages ("Invalid email or password") — no user enumeration on sign-in, sign-up, reset.
- Email confirmation on; minimum password length ≥ 8 (ASVS 5 recommends supporting long passphrases) and leaked-password protection when available; MFA (TOTP) required for admin roles.
- Sign-out invalidates the session server-side (`supabase.auth.signOut()` in a Server Action).
- Validate `next`/redirect params as relative paths (open-redirect protection).
- Re-authenticate (or require recent sign-in) before changing email/password or other sensitive settings.

**NEVER**
- Authorize from `getSession()` alone, decode JWTs without verification, build custom password storage, or keep tokens in localStorage.
- Put auth checks only in client components.

**CHECK**
- Vitest: `requireUser`/`requireRole` redirect when no user or wrong role; callback route rejects absolute `next`.
- Playwright: sign-in error message is generic; protected routes redirect.

## A08:2025 – Software or Data Integrity Failures
CWE-502 Deserialization of Untrusted Data.

**MUST**
- Verify webhook signatures (HMAC, timing-safe compare) and timestamps before processing; make handlers idempotent.
- Schema changes only via `supabase/migrations`, applied by Supabase branching/GitHub integration on merge to `main`.
- Protect `main`: required reviews + required CI checks; no force pushes.
- Load third-party scripts only from allowlisted origins in CSP; use `next/script` with `integrity` where a static asset hash is available; self-host fonts via `next/font`.
- Parse JSON with zod after `JSON.parse`; never deserialize into class instances or execute data.

**NEVER**
- Process unsigned webhooks, run prod schema edits by hand, or auto-update dependencies without CI.

**CHECK**
- Vitest: webhook handler rejects bad/missing signature and replayed timestamp.
- Branch protection confirmed at release gate.

## A09:2025 – Security Logging and Alerting Failures
**MUST**
- Log security events with `lib/logger.ts` as structured JSON: sign-in failure, MFA failure, authorization denial, validation rejection spikes, webhook signature failure, admin actions (who, what, when, target id), rate-limit hits.
- Include `requestId`, `userId` (if known), route, outcome; never secrets, tokens, passwords, full card numbers or unnecessary PII.
- Configure a Vercel log drain / observability and at least one alert (e.g. spike in 401/403/5xx, auth failures).
- Keep an audit table for admin actions if the app has admin data changes (insert-only, RLS read for admins).

**NEVER**
- Log request bodies wholesale, swallow errors silently, or log the same error at every layer.

**CHECK**
- Vitest: logger redaction test; authorization-denied path emits a `warn` security event (spy on logger).
- Release gate: alert configured and test-fired.

## A10:2025 – Mishandling of Exceptional Conditions
CWE-476-class null handling, fail-open bugs.

**MUST**
- Fail closed: any error in auth/authorization/validation → deny. `requireUser()` redirects on error, never continues.
- Server Actions return typed results (`{ ok: false, message }`) for expected errors; unexpected errors are caught at boundaries (`error.tsx`, `global-error.tsx`) and logged once with a digest.
- Show users generic messages; never stack traces, SQL errors or Supabase error details.
- Check every `{ data, error }` from supabase-js; handle `null` data explicitly (TypeScript strict + `noUncheckedIndexedAccess`).
- Set timeouts (`AbortSignal.timeout`) on outbound fetches; handle retries idempotently.
- Transactions/RPCs for multi-step writes so partial failure doesn't leave inconsistent state.

**NEVER**
- `catch {}` without handling/logging, `try { … } catch { return true }` in permission checks, or ignore `error` from Supabase calls.

**CHECK**
- Vitest: every action has error-path tests (Supabase error mocked → generic message, logged, nothing leaked).
- Branch coverage ≥ 95% enforces that error branches are exercised.
- Playwright: forced error renders styled 500 page without details.
