# Standard gap audit template — docs/standard-gap-report.md

Date: · Next.js version: · Package manager: · Auditor:

| # | Area | Check | Current state | Gap | Risk | Proposed step | Size |
|---|---|---|---|---|---|---|---|
| 1 | Framework | Next.js latest patched 16.x, App Router only | | | | | |
| 2 | TypeScript | `strict`, `noUncheckedIndexedAccess` | | | | | |
| 3 | Banned deps | no jQuery, Bootstrap CSS/JS, AOS, gulp, react-bootstrap, auth-helpers | | | | | |
| 4 | A01 Access control | RLS on every table; server-side `requireUser/requireRole`; ownership filters | | | | | |
| 5 | A02 Misconfiguration | security headers/CSP; env validated; private buckets; advisors clean | | | | | |
| 6 | A03 Supply chain | lockfile, frozen install, audit in CI, Dependabot, SHA-pinned actions | | | | | |
| 7 | A04 Crypto/secrets | no secrets in git or `NEXT_PUBLIC_*`; HTTPS/HSTS | | | | | |
| 8 | A05 Injection | zod on all inputs; no raw HTML/eval/string SQL | | | | | |
| 9 | A06 Insecure design | threat notes; rate limits; server-enforced business rules | | | | | |
| 10 | A07 Authentication | `@supabase/ssr`, `getUser/getClaims`, MFA admins, generic errors | | | | | |
| 11 | A08 Integrity | verified webhooks; migrations via CI; protected main | | | | | |
| 12 | A09 Logging/alerting | structured security logs; alerts configured | | | | | |
| 13 | A10 Exceptional conditions | fail closed; error boundaries; Supabase errors handled | | | | | |
| 14 | ASVS 5.0.0 L2 | spot-check auth, session, access control, validation chapters | | | | | |
| 15 | Tests | Vitest + v8 coverage; current % lines/statements/functions/branches | | | | | |
| 16 | E2E | Playwright smoke in CI | | | | | |
| 17 | DB tests | pgTAP RLS tests in CI | | | | | |
| 18 | CI | lint, typecheck, coverage gate, docs:check, audit, build, e2e, db; required checks | | | | | |
| 19 | Docs | README, architecture, components, database, security, testing, operations; docs:check | | | | | |
| 20 | Design system | tokens core/project split; primitives in `components/ui`; no inline hex | | | | | |
| 21 | Accessibility | keyboard, focus, labels, contrast, reduced motion | | | | | |
| 22 | Ops | previews, Supabase branching, logging, health, backups | | | | | |

## Plan
Ordered list of small PRs (High risk first), each: goal · files · tests · docs · rollback.
