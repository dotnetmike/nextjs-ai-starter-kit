---
applyTo: "src/lib/supabase/**,src/server/**,src/proxy.ts,src/app/api/**,supabase/**"
---
Follow the Security (OWASP Top 10:2025) and Architecture sections of AGENTS.md, `.github/skills/secure-by-default/SKILL.md`, and `.github/skills/connect-supabase-vercel/SKILL.md`. Use `@supabase/ssr` clients from `src/lib/supabase`, zod-validate inputs, authorize with `getUser()`/`getClaims()` on the server, keep the secret key server-only, and ship every table with RLS policies, a migration, and a policy test.
