---
name: connect-supabase-vercel
description: Link the repo to a Vercel project, install Supabase from the Vercel Marketplace, pull env vars, wire SSR cookie auth with @supabase/ssr and a Next 16 proxy, add RLS-protected migrations with tests, and set up Supabase preview branches so Vercel previews never touch production data. Use when adding the database/auth layer or changing Supabase/Vercel wiring.
---

# Connect Supabase via Vercel

Code templates: `references/supabase-code.md`. SQL/RLS templates: `references/rls.md`.

Steps that need the project owner's browser or account (Marketplace install, GitHub app, dashboard toggles) — tell them exactly what to click and wait; never guess credentials.

## 1. Vercel project
```bash
pnpm add -g vercel@latest       # or: pnpm dlx vercel@latest
vercel login
vercel link                     # create or pick the project; commits nothing secret (.vercel/ is gitignored)
```
Connect the GitHub repo in Vercel (Project → Settings → Git) so every PR gets a preview deployment. Production branch: `main`.

## 2. Install Supabase from the Vercel Marketplace
Vercel dashboard → **Storage / Marketplace → Supabase → Install** → create the Supabase project (pick region near users) → **Connect Project** to this Vercel project for Development, Preview, Production.
The integration syncs: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_JWT_SECRET`, `POSTGRES_*` (and legacy `*_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` while legacy keys are enabled — prefer publishable/secret keys; legacy keys are slated for deprecation end of 2026).

Only the two `NEXT_PUBLIC_*` vars are browser-safe. Everything else is server-only.

## 3. Pull env locally
```bash
vercel env pull .env.local      # development env; never commit
```
Confirm `.env.local` is gitignored. Update `src/lib/env.ts`: make `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` required; keep `SUPABASE_SECRET_KEY` server-only. Add any new names to `.env.example` with empty values.

## 4. Install libraries and Supabase CLI
```bash
pnpm add @supabase/supabase-js @supabase/ssr
pnpm add -D supabase
pnpm supabase init              # creates supabase/config.toml
pnpm supabase login && pnpm supabase link --project-ref <ref>
```
Local dev DB (Docker): `pnpm supabase start`. Use local for development and tests; use the hosted project only through deployments.

## 5. Wire SSR auth (templates in references/supabase-code.md)
- `src/lib/supabase/client.ts` — `createBrowserClient(url, publishableKey)`.
- `src/lib/supabase/server.ts` — `createServerClient` with `cookies()` `getAll/setAll`.
- `src/lib/supabase/admin.ts` — secret-key client, `import "server-only"`, no session persistence.
- `src/lib/supabase/proxy.ts` + `src/proxy.ts` — refresh session on each request; matcher excludes static assets. (Next 16 renamed `middleware.ts` → `proxy.ts`, export `proxy`.) Proxy only refreshes cookies and may redirect obviously-unauthenticated `/admin` requests for UX; **real authorization stays in server code**.
- `src/lib/auth.ts` — `requireUser()` and `requireRole()` using `supabase.auth.getUser()` (or `getClaims()`), redirect to `/sign-in?next=`.
- `src/app/auth/callback/route.ts` — exchange code for session (OAuth, magic link, email confirm); validate `next` is a relative path.
- Auth Server Actions in `src/server/actions/auth.ts`: signIn, signUp, signOut, requestReset, updatePassword, verifyOtp — zod-validated, generic error messages (no user enumeration).
- Supabase Dashboard → Auth → URL Configuration: Site URL = production domain; Redirect URLs include `http://localhost:3000/**` and the Vercel preview wildcard `https://*-<team-slug>.vercel.app/**`.

## 6. Schema with RLS (templates in references/rls.md)
```bash
pnpm supabase migration new init_profiles
# edit supabase/migrations/<ts>_init_profiles.sql
pnpm supabase db reset          # applies migrations + seed locally
pnpm supabase test db           # runs pgTAP policy tests in supabase/tests
pnpm supabase gen types typescript --local > src/lib/supabase/database.types.ts
```
Every table: `enable row level security` + explicit policies per operation + pgTAP test. Add `"db:types"`, `"db:reset"`, `"db:test"` scripts (and list them in the README commands block).

From the first migration on, the CI `db` job (Supabase local + `supabase test db` + RLS-enabled check, template in `automated-testing`) is **required** and must be a required status check on `main`. Create `docs/database.md` (migrations, tables, policies, buckets — template in `docs-sync`) and keep it in sync with every migration.

Security: this step implements OWASP Top 10:2025 A01 (RLS, server authz), A04 (secrets server-only), A07 (auth via `@supabase/ssr`). Follow `secure-by-default` and add the tests it lists (auth guards, callback `next` validation, proxy redirect).

## 7. Preview branches (previews never hit production)
1. Supabase Dashboard → Project → **Branching** → enable, connect the GitHub repo, set production branch `main`, Supabase directory `supabase`.
2. Ensure the Vercel ↔ Supabase project connection exists (step 2) and the Vercel GitHub integration is on.
3. On each PR, Supabase creates a preview branch DB, runs migrations + `seed.sql`, and writes that branch's env vars into the Vercel **Preview** environment for that Git branch, then redeploys the latest preview.
4. Verify on the first PR: the preview's `NEXT_PUBLIC_SUPABASE_URL` project ref differs from production. If it matches production, stop and fix before merging schema changes.
5. Merging to `main` applies migrations to production via Supabase's GitHub integration. Never `supabase db push` to production from a laptop.
6. Seed data is fake only. Never copy production data into preview branches.

## 8. Storage
Buckets private by default (create via migration/`config.toml`). Storage RLS policies on `storage.objects` scoped to `auth.uid()` folder prefix. Enforce `file_size_limit` and `allowed_mime_types` on the bucket, re-check on the server, serve with `createSignedUrl` (short expiry). Add the storage host to CSP `img-src`/`connect-src`.

## 9. Verify
- `pnpm build` passes with pulled env.
- Sign up → confirm → sign in → `/admin` works; signed out `/admin` redirects.
- In the browser bundle (`.next/static`), search for `sb_secret` / `SUPABASE_SECRET_KEY` — must find nothing.
- `pnpm supabase test db` green; anon role cannot read other users' rows.
- `pnpm test:coverage` ≥ 95% including `lib/supabase/*`, `lib/auth.ts`, `proxy.ts`, auth actions and the callback route (Supabase mocked).
- `pnpm docs:check` passes: new env vars in README/.env.example, new routes (`/auth/callback`, auth pages) in `docs/architecture.md`, migrations/tables in `docs/database.md`; auth flow described in `docs/architecture.md` and `docs/security.md`.
