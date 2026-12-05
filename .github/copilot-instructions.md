# Copilot instructions

The full project standard is in [`AGENTS.md`](../AGENTS.md) at the repo root — follow it. Procedures are in `.github/skills/*/SKILL.md` (identical to `.agents/skills`).

**Two instruction sets:** new project (no app yet) → `.github/skills/start-new-project/SKILL.md`. Existing project → `.github/skills/maintain-existing-project/SKILL.md` (read code and docs first, never re-scaffold, smallest change that meets the request).

Key rules (summary only; AGENTS.md wins on conflict):
- Next.js latest stable 16.x **App Router** only; Server Components by default; `"use client"` only for interaction.
- TypeScript strict; Tailwind + CSS-variable tokens + cva components in `src/components/ui`.
- Never use jQuery, AOS, gulp, PHP, Bootstrap CSS/JS, Pages Router, or `next/router`.
- **Security is required:** OWASP Top 10:2025 and ASVS 5.0.0 Level 2 — follow `.github/skills/secure-by-default/SKILL.md` and its `references/owasp-top10-2025.md`. Supabase via `@supabase/ssr`; secret key server-only; RLS on every table; zod-validate every server input; authorize every mutation on the server.
- **Testing is required:** fully automated, ≥ 95% lines/statements/functions/branches (`.github/skills/automated-testing/SKILL.md`).
- **Docs stay 100% in sync:** update `README.md` and `docs/*` in the same change (`.github/skills/docs-sync/SKILL.md`); `pnpm docs:check` must pass.
- Env only via `src/lib/env.ts`. pnpm, lockfile committed.
- Done only when `pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm docs:check` pass.
