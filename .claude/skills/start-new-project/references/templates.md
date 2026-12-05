# Templates (original code for this kit)

Adjust to the current Next.js/Tailwind docs if an API has moved; keep the intent.

## src/app/globals.css
```css
@import "tailwindcss";
@import "../styles/tokens.core.css";
@import "../styles/tokens.project.css";

@theme inline {
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary-tint: var(--primary-tint);
  --color-foreground: var(--body-color);
  --color-background: var(--body-bg);
  --color-border: var(--border-color);
  --color-placeholder: var(--placeholder-color);
  --color-success: var(--success);
  --color-warning: var(--warning);
  --color-danger: var(--danger);
  --color-info: var(--info);
  --color-gray-100: var(--gray-100);
  --color-gray-200: var(--gray-200);
  --color-gray-300: var(--gray-300);
  --color-gray-400: var(--gray-400);
  --color-gray-500: var(--gray-500);
  --color-gray-600: var(--gray-600);
  --color-gray-700: var(--gray-700);
  --color-gray-800: var(--gray-800);
  --color-gray-900: var(--gray-900);
  --font-sans: var(--font-inter), "Rubik", "Open Sans", "Roboto", sans-serif;
  /* Source tokens use a --ds- prefix so these Tailwind theme names do not reference themselves. */
  --radius-sm: var(--ds-radius-sm);
  --radius-md: var(--ds-radius-base);
  --radius-lg: var(--ds-radius-lg);
  --radius-xl: var(--ds-radius-xl);
  --shadow-xs: var(--ds-shadow-xs);
  --shadow-sm: var(--ds-shadow-sm);
  --shadow: var(--ds-shadow-default);
  --shadow-md: var(--ds-shadow-md);
  --shadow-lg: var(--ds-shadow-lg);
  --shadow-xl: var(--ds-shadow-xlg);
  --shadow-subtle: var(--ds-shadow-subtle);
  --shadow-focus: var(--ds-shadow-focus);
  --radius-pill: var(--ds-radius-pill);
  --ease-spring: var(--ds-ease-spring);
}

@layer base {
  html { color: var(--body-color); background: var(--body-bg); }
  body { font-family: var(--font-sans); font-size: 1rem; line-height: 1.5; -webkit-font-smoothing: antialiased; }
  h1, h2, h3, h4, h5, h6 { font-weight: 500; line-height: 1.2; }
  ::placeholder { color: var(--placeholder-color); }
  :focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## src/lib/utils.ts
```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
```

## src/lib/env.ts
```ts
import { z } from "zod";

const server = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  SUPABASE_SECRET_KEY: z.string().min(1).optional(), // server-only; required only if admin client is used
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

const client = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),        // required after connect-supabase-vercel
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1).optional(),
});

// NEXT_PUBLIC_* must be referenced literally so Next can inline them in the browser bundle.
const clientValues = {
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
};

const isServer = typeof window === "undefined";
const parsed = (isServer ? server.merge(client) : client).safeParse(
  isServer ? { ...process.env, ...clientValues } : clientValues,
);
if (!parsed.success) {
  console.error("Invalid environment variables", parsed.error.flatten().fieldErrors);
  throw new Error("Invalid environment variables");
}
export const env = parsed.data as z.infer<typeof server> & z.infer<typeof client>;
```
After Supabase is connected, remove `.optional()` from the two Supabase public vars.

## .env.example
```bash
# Public (safe in browser)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
# Server-only (never prefix with NEXT_PUBLIC_)
SUPABASE_SECRET_KEY=
LOG_LEVEL=info
```

## next.config.ts (security headers)
```ts
import type { NextConfig } from "next";
import "./src/lib/env"; // fail build on invalid env

const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""),
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabase}`,
  "font-src 'self' data:",
  `connect-src 'self' ${supabase} ${supabase.replace("https", "wss")}`,
  "frame-src 'self' https://www.youtube-nocookie.com https://player.vimeo.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/(.*)",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
      ],
    }];
  },
};
export default nextConfig;
```
Upgrade path: move to a nonce-based CSP set in `src/proxy.ts` (per Next.js CSP guide) when you can drop `'unsafe-inline'` for scripts.

## src/lib/logger.ts
```ts
import "server-only";
type Level = "debug" | "info" | "warn" | "error";
const order: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const min = order[(process.env.LOG_LEVEL as Level) ?? "info"] ?? 20;
const REDACT = /(password|secret|token|key|authorization|cookie)/i;

function redact(ctx: Record<string, unknown> = {}) {
  return Object.fromEntries(Object.entries(ctx).map(([k, v]) => [k, REDACT.test(k) ? "[redacted]" : v]));
}
function log(level: Level, msg: string, ctx?: Record<string, unknown>) {
  if (order[level] < min) return;
  const line = JSON.stringify({ ts: new Date().toISOString(), level, msg, ...redact(ctx) });
  (level === "error" ? console.error : level === "warn" ? console.warn : console.log)(line);
}
export const logger = {
  debug: (m: string, c?: Record<string, unknown>) => log("debug", m, c),
  info: (m: string, c?: Record<string, unknown>) => log("info", m, c),
  warn: (m: string, c?: Record<string, unknown>) => log("warn", m, c),
  error: (m: string, c?: Record<string, unknown>) => log("error", m, c),
};
```

## src/app/api/health/route.ts
```ts
export const dynamic = "force-dynamic";
export function GET() {
  return Response.json({ status: "ok", time: new Date().toISOString() });
}
```

## src/app/(site)/error.tsx (pattern for every route group)
```tsx
"use client";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ErrorPage } from "@/components/patterns/error-page";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]); // swap for client error reporter if added
  return (
    <ErrorPage code="500" title="Something went wrong" description="Please try again. If it keeps happening, contact support."
      action={<Button onClick={reset}>Try again</Button>} />
  );
}
```
`ErrorPage` is a pattern: centred Section, large tinted-primary code numeral, heading, muted lead text, primary action + ghost "Back home". Reuse it for 404, 500 and maintenance.

## CI, Vitest, Playwright, Dependabot
Use the templates in `automated-testing/references/testing-templates.md` (single source, includes the 95% coverage thresholds, e2e and pgTAP jobs).

## Docs and docs check
Use `docs-sync/references/check-docs.mjs` and `docs-sync/references/doc-templates.md`.
