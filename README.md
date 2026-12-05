# Next.js AI Starter Kit

A drop-in set of AI rules, instructions and skills so **Cursor** (primary), **Claude Code** and **GitHub Copilot** build websites with an original, token-driven design system — on the latest stable **Next.js 16 (App Router)**, deployed on **Vercel**, with **Supabase** via the Vercel Marketplace — to production standards.

All text, design tokens and code samples in this kit are original (see [Licence, trademarks and acknowledgements](#licence-trademarks-and-acknowledgements)). The kit steers agents away from jQuery, gulp, PHP and Bootstrap.

**Built-in standards on every change:**
- **Security:** OWASP Top 10:2025, OWASP ASVS 5.0.0 Level 2, OWASP Cheat Sheet Series, OWASP Secure Headers, CWE Top 25 (2025), OWASP API Security Top 10 (2023), supply-chain controls, NIST SSDF v1.1 practices.
- **Testing:** fully automated (Vitest, Playwright, pgTAP) with a **95% coverage gate** on lines, statements, functions and branches — CI fails the PR below 95%.
- **Documentation:** every code change updates the docs in the same commit/PR so code and docs stay **100% in sync**; `pnpm docs:check` blocks drift in CI.

## Two instruction sets — which one to use

| | **1. Start a new project** | **2. Update or maintain an existing project** |
|---|---|---|
| When | Empty repo, no app yet | The app already exists (any Next.js code) |
| Entry skill | `start-new-project` (then `connect-supabase-vercel`) | `maintain-existing-project` |
| What the AI does | Scaffolds Next.js 16, tokens, site/admin/auth shells, security baseline, tests + 95% gate, CI, docs | Reads current code and docs first, never re-scaffolds, makes the smallest change, applies the same security/testing/docs standard; can audit an older project and bring it up to standard step by step |

Both sets use the same supporting skills: `build-ui-pattern`, `connect-supabase-vercel`, `secure-by-default`, `automated-testing`, `docs-sync`, `production-readiness`.

### Starter prompt 1 — new project (paste into Cursor)
> Start a new project using this kit (instruction set 1). Read `AGENTS.md`, then follow the `start-new-project` skill exactly. Project name: **my-site** (display name "My Site"). Use pnpm and the latest stable Next.js 16 (not canary), App Router, TypeScript strict, Tailwind v4 with the default tokens from `build-ui-pattern/references/tokens.md`. Include the public site shell (sticky header with overlay mode on the home hero, dark footer, scroll-to-top), the admin shell (sticky sidebar + sticky header) behind an auth-guard stub, the auth sign-in cover layout, and styled 404/500/maintenance pages. Build a demo home page with a hero, a feature grid using scroll reveals, and a stats row with count-up. Apply the `secure-by-default` baseline (OWASP Top 10:2025, ASVS 5.0.0 Level 2) including security headers. Set up `automated-testing`: Vitest with v8 coverage thresholds of 95% for lines, statements, functions and branches, the first-scaffold test set, Playwright e2e, and the CI workflow that fails below 95%. Create the docs with `docs-sync` (README, docs/architecture, components, security, testing, operations) and `pnpm docs:check`. Do not use jQuery, Bootstrap, AOS or the Pages Router. Do not connect Supabase yet. Finish by running `pnpm verify`, `pnpm build` and `pnpm test:e2e`, and report the coverage numbers, what you created, and anything you need from me.

### Starter prompt 2 — existing project (paste into Cursor)
> This is an existing project — use instruction set 2. Read `AGENTS.md`, then follow the `maintain-existing-project` skill. First read the current code, `README.md` and `docs/`, and run the existing checks to record the baseline. Do not re-scaffold or restructure working code. My request: **<describe the change>**. Make the smallest change that meets it, reuse existing components and tokens, apply `secure-by-default` for any OWASP Top 10:2025 category it touches, add or update tests so coverage stays at least 95% for lines, statements, functions and branches, and update the affected docs in the same change so code and docs stay in sync. Before finishing, run `pnpm lint`, `pnpm typecheck`, `pnpm test:coverage` and `pnpm docs:check` (plus e2e/db tests if relevant) and report what changed, coverage numbers, docs updated, and any pre-existing problems you did not fix.

*Older project not yet on this standard?* Use: "This is an existing project that predates the kit. Follow `maintain-existing-project` → Legacy projects. Do a read-only audit first and write `docs/standard-gap-report.md`; don't change code yet."

## What's in here

| Path | For | Purpose |
|---|---|---|
| `AGENTS.md` | all tools | **The standard. Source of truth.** Two instruction sets, stack, architecture, design, security (§5), testing (§6), documentation (§7), ops, a11y, definition of done. |
| `CLAUDE.md` | Claude Code | `@AGENTS.md` import only. |
| `.cursor/rules/00-core.mdc` | Cursor | Always-on short rules: pick the instruction set, security/testing/docs non-negotiables. |
| `.cursor/rules/ui-design-system.mdc` | Cursor | Auto-attached on components/pages/styles. |
| `.cursor/rules/supabase-data.mdc` | Cursor | Auto-attached on Supabase, server actions, API, migrations. |
| `.cursor/rules/security-ops.mdc` | Cursor | Auto-attached on config, env, auth, API, CI, deps, error pages (OWASP). |
| `.cursor/rules/testing-docs.mdc` | Cursor | Auto-attached on tests, coverage config, docs. |
| `.github/copilot-instructions.md` | Copilot | Short summary; points to AGENTS.md and both instruction sets. |
| `.github/instructions/*.instructions.md` | Copilot | Path-scoped UI, Supabase, tests and docs reminders. |
| `.agents/skills/` | all tools | **Canonical skills** (procedures). |
| `.cursor/skills/`, `.claude/skills/`, `.github/skills/` | Cursor / Claude / Copilot | **Identical copies** of `.agents/skills`. |

### Skills
| Skill | Set | What it does |
|---|---|---|
| `start-new-project` | **1 (new)** | Scaffolds Next.js 16, TS strict, Tailwind v4, tokens, site/admin/auth shells, error pages, env validation, security baseline, tests + 95% gate, CI, docs. |
| `maintain-existing-project` | **2 (existing)** | Read first, smallest change, same standards; legacy gap audit + gradual upgrade (coverage ratchet, incremental migrations). |
| `build-ui-pattern` | both | Controls, containers, sections, motion. Token sheet, component catalog, motion spec, layouts in `references/`. |
| `connect-supabase-vercel` | both | Vercel link, Marketplace Supabase, `vercel env pull`, `@supabase/ssr`, `proxy.ts`, RLS + pgTAP, preview branches. |
| `secure-by-default` | both | OWASP Top 10:2025 mapping (MUST / NEVER / CHECK per category) + other standards with editions. |
| `automated-testing` | both | Vitest + v8 coverage 95% gate, Playwright e2e, pgTAP, CI templates, what each change must test. |
| `docs-sync` | both | Which docs stay in sync, `check-docs.mjs` script, doc templates, PR template, automated vs manual checks. |
| `production-readiness` | both | GO/NO-GO: OWASP category review, coverage gate, docs sync, headers, secrets, RLS, CI, backups, a11y, performance. |

**Source of truth:** standards live only in `AGENTS.md`; skills hold procedures, catalogs and templates. The four skill folders are byte-identical; edit `.agents/skills` and re-sync:
```bash
for d in .cursor/skills .claude/skills .github/skills; do rm -rf "$d"; mkdir -p "$d"; cp -R .agents/skills/. "$d"/; done
```

## Documentation rule (code and docs 100% in sync)
Every code change updates the docs in the same commit/PR: `README.md` (setup, commands, env), `docs/architecture.md`, `docs/components.md`, `docs/database.md`, `docs/security.md`, `docs/testing.md`, `docs/operations.md`. `pnpm docs:check` automatically fails CI when env vars, scripts, routes, components, migrations or tables drift from the code, or when code changed (including tests) and neither `docs/` nor `README.md` changed. There is no waiver. Prose accuracy can't be proven by a tool, so the agent re-reads affected docs against the diff and the reviewer confirms the PR's Docs line.

## How to use it

1. **Copy the kit** into the project root, **including the dot-folders** (`.cursor`, `.github`, `.agents`, `.claude`).
   - Windows PowerShell: `Copy-Item -Recurse -Force "C:\path\nextjs-ai-starter-kit\*" "C:\path\my-project\"` — check the dot-folders arrived.
   - macOS/Linux: `cp -R nextjs-ai-starter-kit/. my-project/`
   - Existing project that already has a `README.md` or `.github/`: don't overwrite them — keep the project's README and merge `.github` files by hand (kit README is for you, not the project). In a new project, `start-new-project` moves this file to `docs/ai-kit.md` and the kit `LICENSE` to `docs/ai-kit-LICENSE` and writes the app's own README.
2. Open the folder in Cursor and paste **starter prompt 1** (new) or **2** (existing).
3. New project, after scaffold: *"Connect Supabase and Vercel using the connect-supabase-vercel skill."* You do the browser steps (Vercel login, Marketplace install, Branching toggle) when asked.
4. Day-to-day: use set 2 for every change. Example: *"Add a pricing page with three tiers."*
5. Before going live: *"Run the production-readiness skill and give me GO/NO-GO."*

## Defaults you can change
All in `AGENTS.md` §2 (and `tokens.project.css` for branding): Tailwind v4, Radix primitives, sonner, lucide, Vitest/Playwright, pnpm, coverage threshold, ASVS level. Change them there first, re-sync skills, then tell the agent.

## Keep it current
- Next.js: always `next@latest` stable; apply security releases promptly (one announced for 15 Dec 2026).
- Supabase legacy `anon`/`service_role` keys are being deprecated (end of 2026); this kit uses publishable/secret keys.
- Standards editions verified 4 Dec 2026: OWASP Top 10:2025, ASVS 5.0.0, CWE Top 25 2025, API Security Top 10 2023, NIST SSDF v1.1 (v1.2 still draft). Recheck yearly.

## Licence, trademarks and acknowledgements

**Licence.** The kit is released under the [MIT License](LICENSE) (copyright 2026 Michael Santos). You may use, copy, modify and redistribute it, including in commercial projects, provided the copyright and licence notice stay with copies of the kit files. The kit is provided "as is", without warranty. Code you generate with it belongs to your project and is not covered by this licence.

**Trademarks.** Next.js and Vercel are trademarks of Vercel, Inc. Supabase is a trademark of Supabase, Inc. Cursor is a trademark of Anysphere, Inc. Claude and Claude Code are trademarks of Anthropic, PBC. GitHub and GitHub Copilot are trademarks of GitHub, Inc. (Microsoft). OWASP is a trademark of the OWASP Foundation. Playwright is a trademark of Microsoft; Vitest, Tailwind CSS, Radix UI and other names belong to their respective owners. Names appear only to say which tools and standards the kit targets. This project is independent and is not affiliated with, endorsed by or sponsored by any of them.

**Acknowledgements.** The security mapping follows the structure of the [OWASP Top 10:2025](https://owasp.org/Top10/2025/) (CC BY-SA 4.0, © OWASP Foundation); category names are used as identifiers and every rule is written in this kit's own words. It also references the OWASP ASVS, Cheat Sheet Series and Secure Headers Project, the MITRE CWE Top 25, NIST SP 800-218 (SSDF) and WCAG 2.2 (W3C) by name only. Code samples are short original snippets that use the public APIs of Next.js, Supabase, Playwright, Vitest and Radix UI; check each library's own licence for the packages you install. Default colours use a neutral slate scale and a teal brand colour chosen for this kit.

**Third-party themes.** Do not copy markup, styles or scripts from commercial or third-party themes or templates (for example ThemeForest or Wrapmarket items) into a project or into this kit unless your licence for that item allows it. Many such licences forbid publishing or redistributing the item or derivatives of it.
