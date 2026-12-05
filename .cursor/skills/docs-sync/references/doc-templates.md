# Doc templates (project repo)

Inside a marker block, **only the inventory items** are written as `code` spans (one per item). Do not use backticks anywhere else inside the block (descriptions, notes) or the checker will treat them as items.

## README.md (excerpt)
```md
## Commands
<!-- docs:scripts -->
| Command | What it does |
|---|---|
| `dev` | Start Next.js dev server |
| `build` | Production build |
| `start` | Serve production build |
| `lint` | ESLint |
| `typecheck` | TypeScript check (tsc --noEmit) |
| `test` | Vitest once |
| `test:watch` | Vitest watch |
| `test:coverage` | Vitest with 95% coverage gate |
| `test:e2e` | Playwright e2e |
| `docs:check` | Verify docs match code |
| `verify` | lint + typecheck + coverage + docs |
| `format` | Prettier |
<!-- /docs:scripts -->

## Environment variables
<!-- docs:env -->
| Name | Scope | Purpose |
|---|---|---|
| `NODE_ENV` | server | runtime mode |
| `LOG_LEVEL` | server | logger threshold |
| `SUPABASE_SECRET_KEY` | server-only secret | admin client (bypasses RLS) |
| `NEXT_PUBLIC_SITE_URL` | public | canonical URL |
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase API URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public | Supabase publishable key |
<!-- /docs:env -->
```
(`.env.example` must list the same names. `NODE_ENV` may be listed with an empty value or commented explanation — keep the name present.)

## docs/architecture.md (excerpt)
```md
## Route inventory
<!-- docs:routes -->
| Route | Group | Access | Notes |
|---|---|---|---|
| `/` | (site) | public | home |
| `/sign-in` | (auth) | public | cover layout |
| `/admin` | (admin) | requireUser | dashboard |
| `/maintenance` | — | public | maintenance page |
| `API /api/health` | api | public | liveness |
| `API /auth/callback` | auth | public | code exchange |
<!-- /docs:routes -->
```

## docs/components.md (excerpt)
```md
<!-- docs:components -->
| File | Kind | Variants / props |
|---|---|---|
| `ui/button` | server | variant solid/tonal/tonal-static/outline/ghost/link · size sm/md/lg/icon · shape · hoverLift · shadow · asChild · loading |
| `motion/reveal` | client | effect · delay · duration · once · offset |
<!-- /docs:components -->
```

## docs/database.md (excerpt)
```md
## Migrations
<!-- docs:migrations -->
- `20261204000000_init_profiles.sql` — profiles + projects, RLS
<!-- /docs:migrations -->

## Tables
<!-- docs:tables -->
### `profiles`
RLS: select own · update own (full_name, avatar_path only)
### `projects`
RLS: select/insert/update/delete own (owner_id = auth.uid())
<!-- /docs:tables -->
```

## .github/pull_request_template.md
```md
## What & why

## OWASP Top 10:2025 categories touched
<!-- e.g. A01 (new action checks owner), A05 (zod schema) — or "none" -->

## Docs
<!-- list the docs updated in this change; required whenever code changed -->

## Checklist
- [ ] `pnpm verify` passes (lint, typecheck, coverage ≥ 95% on lines/statements/functions/branches, docs:check)
- [ ] e2e and db tests pass in CI
- [ ] Docs re-read against the diff; no stale statements remain
- [ ] Security: secure-by-default checks for touched categories added
```
