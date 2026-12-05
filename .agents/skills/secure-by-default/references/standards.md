# Other required standards (verified 4 Dec 2026)

Only standards that fit a Next.js + Supabase + Vercel web app are listed.

| Standard | Edition | How we use it |
|---|---|---|
| **OWASP Top 10** | **2025** (current; 2021 is the previous edition) | Required risk baseline. Mapping: `owasp-top10-2025.md`. |
| **OWASP ASVS** | **5.0.0** (published 30 May 2025) | **Level 2 is the default target for production apps.** Level 1 only for static brochure sites with no auth/data; Level 3 only if the project owner specifies high-assurance (payments core, health, critical data). Reference requirements as `v5.0.0-<chapter>.<section>.<req>`. |
| **OWASP Cheat Sheet Series** | living (cheatsheetseries.owasp.org) | The how-to reference when implementing a control. Most relevant: Authentication, Session Management, Authorization, Input Validation, XSS Prevention, CSRF Prevention, SSRF Prevention, File Upload, Content Security Policy, HTTP Headers, Logging, Error Handling, Secrets Management, Query Parameterization, NPM Security, Mass Assignment, Multifactor Authentication. |
| **OWASP Secure Headers Project** | living (owasp.org/www-project-secure-headers) | Source for the header set in `next.config.ts`. Recheck recommended values at each release gate. |
| **CWE Top 25 Most Dangerous Software Weaknesses** | **2025** (MITRE/CISA) | Used to tag findings and tests with CWE IDs. Web-relevant entries: CWE-79, 89, 352, 862, 22, 94, 78, 434, 502, 863, 20, 284, 200, 306, 918, 77, 639, 770. Memory-safety CWEs (787, 416, 125, 120, 121, 122, 476 in C/C++ sense) are out of scope for TypeScript code. |
| **OWASP API Security Top 10** | **2023** | Applies to `src/app/api/**` route handlers and any public JSON endpoints: object-level authorization (API1), authentication (API2), property-level authorization / mass assignment (API3 — zod `.strict()` + explicit column lists), unrestricted resource consumption (API4 — rate limits, page size caps), function-level authorization (API5), sensitive business flows (API6 — rate limits/bot checks on sign-up, checkout, contact), SSRF (API7), misconfiguration (API8), inventory (API9 — every endpoint listed in `docs/architecture.md`, enforced by `pnpm docs:check`), unsafe consumption of third-party APIs (API10 — zod-validate responses, timeouts, TLS only). |
| **NIST SSDF** (SP 800-218) | **v1.1** (Feb 2022; v1.2 is still an initial public draft, Dec 2025) | Practical use only: PO (security requirements = this skill), PS (protect code: branch protection, secret scanning, signed/pinned actions), PW (reviews, tests, 95% coverage, SAST/lint), RV (vulnerability response: Dependabot, security-release upgrades within 48h, a `SECURITY.md` contact). No separate paperwork. |
| **WCAG** | 2.2 AA | Accessibility (already in AGENTS.md); not a security standard but part of the release gate. |

## Supply-chain controls (A03 + SSDF PS)
- Lockfile committed; `pnpm install --frozen-lockfile` in CI.
- `pnpm audit --prod --audit-level=high` in CI.
- `.github/dependabot.yml` for `npm` and `github-actions`, weekly.
- Third-party Actions pinned to full commit SHAs; workflow `permissions: contents: read` by default.
- GitHub secret scanning + push protection on; optional CodeQL (`javascript-typescript`) where available on the plan.
- `SECURITY.md` with a contact for vulnerability reports.

## Not included (and why)
PCI DSS (only if card data touches our servers — use a hosted checkout instead), ISO 27001/SOC 2 (organizational, not code-level), OWASP MASVS (mobile apps), OWASP LLM Top 10 (add only if the app ships AI features).
