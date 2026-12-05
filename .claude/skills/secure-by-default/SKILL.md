---
name: secure-by-default
description: Apply the project's required security standards - OWASP Top 10:2025, OWASP ASVS 5.0.0 Level 2, OWASP Cheat Sheet Series, OWASP Secure Headers, CWE Top 25 (2025), OWASP API Security Top 10 (2023) for route handlers, and supply-chain controls - to any code, config, auth, data, upload, API or CI change on the Next.js 16 + Supabase + Vercel stack. Use when writing or reviewing anything that touches input, auth, data access, secrets, headers, dependencies, logging or error handling.
---

# Secure by default

Security is **required**, not optional. Every change must satisfy the OWASP Top 10:2025 mapping in `references/owasp-top10-2025.md` and the other standards in `references/standards.md`. AGENTS.md §5 states the baseline rules; this skill is the detailed how-to.

## Procedure for every change
1. **Classify the change.** Which of these does it touch? input/forms · auth/session · data access/RLS · file upload · outbound fetch · secrets/env · headers/CSP · dependencies/CI · logging/errors. Open the matching OWASP categories in `references/owasp-top10-2025.md`.
2. **Apply the MUST rules** for those categories. Do not apply any NEVER item. If a requirement can't be met, stop and say why — never silently weaken a control.
3. **Write the security tests** listed under "Check" for each category you touched (unit, e2e, or pgTAP). These count toward the 95% coverage gate (see `automated-testing` skill) — security branches (unauthorized, invalid input, error paths) must be covered, not skipped.
4. **Update docs** in the same change: `docs/security.md` (threats, controls, exceptions) and any affected doc per the `docs-sync` skill.
5. **Run the gate:** `pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm docs:check`, plus `pnpm audit --prod --audit-level=high` if dependencies changed and `pnpm db:test` if SQL changed.
6. **Report** which OWASP categories the change touched and how each was addressed (one line each) in the PR description.

## Quick reference — the 10 categories (OWASP Top 10:2025)
| ID | Category | Main controls on this stack |
|---|---|---|
| A01:2025 | Broken Access Control | RLS on every table, `requireUser/requireRole` in server code, ownership filters, SSRF allowlist, CSRF via Server Actions/origin check |
| A02:2025 | Security Misconfiguration | Security headers/CSP, no debug in prod, env validated, private buckets, Supabase advisors clean |
| A03:2025 | Software Supply Chain Failures | Lockfile + frozen installs, `pnpm audit`, Dependabot, SHA-pinned Actions, minimal deps |
| A04:2025 | Cryptographic Failures | HTTPS/HSTS, Supabase Auth for passwords, secrets server-only, no home-made crypto |
| A05:2025 | Injection | zod validation, parameterized supabase-js/RPC, React escaping, no raw HTML, no `eval` |
| A06:2025 | Insecure Design | Threat note per feature, rate limits, least privilege, abuse cases tested |
| A07:2025 | Authentication Failures | Supabase Auth + `@supabase/ssr`, `getUser()/getClaims()`, MFA for admins, generic errors |
| A08:2025 | Software or Data Integrity Failures | Verified webhooks, migrations via CI, no untrusted deserialization, protected `main` |
| A09:2025 | Security Logging and Alerting Failures | Structured security event logs, no secrets/PII, alerts on auth/authorization anomalies |
| A10:2025 | Mishandling of Exceptional Conditions | Fail closed, error boundaries, typed results, no stack traces to users, timeouts |

Detailed MUST / NEVER / CHECK per category: `references/owasp-top10-2025.md`.
Other standards (ASVS L2, Cheat Sheets, Secure Headers, CWE Top 25, API Top 10, supply chain, NIST SSDF): `references/standards.md`.
