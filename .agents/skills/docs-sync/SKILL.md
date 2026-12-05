---
name: docs-sync
description: Keep project documentation 100% in sync with code on every change - README (setup, commands, env), docs/architecture.md, docs/components.md, docs/security.md, docs/database.md, docs/testing.md, docs/operations.md - and enforce it with the automated docs:check script plus the agent/reviewer checklist. Use on every code change, when scaffolding docs, and when docs:check fails.
---

# Docs sync — code and docs change together

**Rule:** every code change updates the documentation **in the same commit/PR**. A change is **not done** if the docs describe something the code no longer does, or the code changed and the docs did not.

## The docs that must stay in sync (project repo)
| File | Must describe | Auto-checked by `pnpm docs:check` |
|---|---|---|
| `README.md` | what the app is, setup, prerequisites, **commands** (`<!-- docs:scripts -->`), **env vars** (`<!-- docs:env -->`: name, public/server, purpose), deploy | env vars ↔ `src/lib/env.ts` and `.env.example`; scripts ↔ `package.json` |
| `docs/architecture.md` | folder structure, dependency direction, route groups, **route inventory** (`<!-- docs:routes -->`, incl. `API /…` handlers), data flow (Server Components → queries; mutations → actions), auth flow (proxy refresh → `requireUser`), caching | routes ↔ `src/app/**/page.tsx` and `route.ts` |
| `docs/components.md` | design-system catalog: every component file (`<!-- docs:components -->`), its variants/props, example, server/client | component files ↔ `src/components/**` |
| `docs/database.md` | **migrations** (`<!-- docs:migrations -->`), **tables** (`<!-- docs:tables -->`) with columns, RLS policies per operation, functions/triggers, storage buckets, seed data | migration files and created tables ↔ `supabase/migrations` |
| `docs/security.md` | OWASP Top 10:2025 posture, ASVS level, threat notes per feature, public endpoints, CSP origins + reason, accepted risks with expiry | change-rule only (manual content) |
| `docs/testing.md` | how to run tests, coverage gate (95% ×4), exclusions and why, any `v8 ignore` with reason | change-rule only |
| `docs/operations.md` | deploy, environments, preview branches, logging/alerts, backups/restore, incident & security-release steps | change-rule only |
| `CHANGELOG.md` (optional) | user-visible changes | — |

Kit instruction files (`AGENTS.md`, `.agents/skills/**`, `.cursor/rules/**`, `.github/copilot-instructions.md`) are updated **when the standard itself changes** (new default, new banned item, new rule), and the skill copies re-synced.

## Procedure on every change
1. Before coding, note which docs the change affects (table above).
2. Make the code change.
3. Update every affected doc in the same change: add new items, **edit or delete stale ones** (stale docs count as a failure, same as missing docs).
4. Run `pnpm docs:check`. Fix every reported drift.
5. Do the manual review below for prose that no script can verify.
6. In the PR description, include a "Docs" line listing the docs updated in this change. There is no waiver: if code changed, including tests, the docs must be updated in the same change.

## What is verified automatically vs manually (be honest)
**Automated (`scripts/check-docs.mjs`, CI-blocking):**
- Env vars: every var in `env.ts` is in README and `.env.example`, and no documented var is missing from `env.ts`.
- Scripts: README commands list equals `package.json` scripts.
- Routes: route inventory equals the actual `page.tsx`/`route.ts` files (route groups and parallel slots stripped; intercepting routes skipped).
- Components: catalog lists exactly the component files that exist.
- Database: documented migrations and tables equal what migrations create/drop.
- Change rule: if code changed (`src/`, `e2e/`, `supabase/`, `package.json`, `next.config.*` or `.env.example`), including test files, at least one of `docs/` or `README.md` must change in the same PR. There is no waiver.

**Not automatically provable (agent + reviewer must verify):**
- Prose accuracy: descriptions of behaviour, variants/props tables, data/auth flow explanations, RLS policy descriptions, threat notes, ops runbooks.
- Diagrams and examples still compile/apply.
The agent must re-read each affected doc section against the diff before finishing, and the reviewer confirms the PR "Docs" line. Tools can prove the inventories match; only review can prove the explanations are true.

## Setup (start-new-project)
1. Copy `references/check-docs.mjs` to `scripts/check-docs.mjs`; add `"docs:check": "node scripts/check-docs.mjs"`.
2. Create the doc files with the marker blocks from `references/doc-templates.md`.
3. CI runs `pnpm docs:check` with `DOCS_BASE_REF=origin/<base>` (and optionally `PR_BODY` from the event payload) in the `verify` job.
4. Add a PR template (`.github/pull_request_template.md`) with the Docs line and checklist.
