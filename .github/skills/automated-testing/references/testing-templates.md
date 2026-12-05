# Testing templates (original; adjust if tool APIs move)

## Install
```bash
pnpm add -D vitest @vitest/coverage-v8 @vitejs/plugin-react jsdom \
  @testing-library/react @testing-library/jest-dom @testing-library/user-event \
  @playwright/test @axe-core/playwright
pnpm exec playwright install --with-deps chromium
```

## package.json scripts
```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "db:test": "supabase test db",
    "docs:check": "node scripts/check-docs.mjs",
    "verify": "pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm docs:check"
  }
}
```

## vitest.config.ts
```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "server-only": path.resolve(__dirname, "src/test/stubs/empty.ts"),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    restoreMocks: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary", "lcov"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/**/*.spec.{ts,tsx}",
        "src/test/**",
        "src/**/*.d.ts",
        "src/lib/supabase/database.types.ts",
        "src/app/**/{page,layout,template,default,loading}.tsx",
        "src/app/**/{sitemap,robots,manifest}.ts",
        "src/app/**/opengraph-image.tsx",
        "src/instrumentation*.ts",
      ],
      thresholds: { lines: 95, statements: 95, functions: 95, branches: 95 },
    },
  },
});
```
Add a re-export barrel to `exclude` only if it contains no logic, and record it in `docs/testing.md`.

## src/test/setup.ts
```ts
import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// matchMedia (reduced motion) — tests override per case
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false, media: query, onchange: null,
    addEventListener: vi.fn(), removeEventListener: vi.fn(),
    addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn(),
  })),
});

// IntersectionObserver — tests trigger entries via the exported helper
type Cb = (entries: Partial<IntersectionObserverEntry>[]) => void;
export const observers: { cb: Cb; el?: Element }[] = [];
class IO {
  constructor(private cb: Cb) {}
  observe(el: Element) { observers.push({ cb: this.cb, el }); }
  unobserve() {} disconnect() {} takeRecords() { return []; }
}
// @ts-expect-error test stub
window.IntersectionObserver = IO;
```
`src/test/stubs/empty.ts`: `export {};`
`src/test/supabase-mock.ts`: a factory returning a chainable mock (`from().select().eq().single()` → `{ data, error }`) and `auth.getUser/getClaims` mocks, used via `vi.mock("@/lib/supabase/server", ...)`.

## Example: reduced-motion test
```tsx
import { render, screen } from "@testing-library/react";
import { Reveal } from "@/components/motion/reveal";

it("renders content visible without animation when reduced motion is preferred", () => {
  vi.mocked(window.matchMedia).mockImplementation((q) => ({ matches: q.includes("reduce"), media: q } as MediaQueryList));
  render(<Reveal effect="fade-up"><p>Hello</p></Reveal>);
  expect(screen.getByText("Hello").closest("[data-reveal]")).toHaveAttribute("data-inview", "true");
});
```

## Example: security headers test
```ts
import nextConfig from "../../next.config";

it("sets required security headers", async () => {
  const rules = await nextConfig.headers!();
  const h = Object.fromEntries(rules[0]!.headers.map((x) => [x.key, x.value]));
  expect(h["Content-Security-Policy"]).toMatch(/frame-ancestors 'none'/);
  expect(h["Content-Security-Policy"]).toMatch(/object-src 'none'/);
  expect(h["X-Content-Type-Options"]).toBe("nosniff");
  expect(h["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
  expect(h["Strict-Transport-Security"]).toMatch(/max-age=\d+/);
  expect(h["Permissions-Policy"]).toBeDefined();
  expect(nextConfig.poweredByHeader).toBe(false);
});
```
(Place in `src/test/security-headers.test.ts`; set the env vars `env.ts` needs in `setup.ts` or with `vi.stubEnv`.)

## Example: auth guard test
```ts
import { vi } from "vitest";
const redirect = vi.fn(() => { throw new Error("NEXT_REDIRECT"); });
vi.mock("next/navigation", () => ({ redirect }));
const getUser = vi.fn();
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth: { getUser } }) }));
import { requireUser } from "@/lib/auth";

it("redirects to sign-in when there is no user", async () => {
  getUser.mockResolvedValue({ data: { user: null } });
  await expect(requireUser("/admin/projects")).rejects.toThrow("NEXT_REDIRECT");
  expect(redirect).toHaveBeenCalledWith("/sign-in?next=%2Fadmin%2Fprojects");
});
it("returns the user when signed in", async () => {
  getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
  await expect(requireUser()).resolves.toEqual({ id: "u1" });
});
```
Note: React `cache()` in `getUser` — mock `react`'s `cache` as identity in tests or reset modules between tests.

## playwright.config.ts
```ts
import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://localhost:3000", trace: "on-first-retry" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: process.env.CI ? "pnpm start" : "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
```

## e2e/smoke.spec.ts
```ts
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("home renders with security headers", async ({ page }) => {
  const res = await page.goto("/");
  expect(res?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(res?.headers()["x-powered-by"]).toBeUndefined();
  await expect(page.getByRole("main")).toBeVisible();
});
test("unknown route shows styled 404", async ({ page }) => {
  const res = await page.goto("/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("404")).toBeVisible();
});
test("signed-out /admin redirects to sign-in", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fadmin/);
});
test("content visible with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-reveal]").first()).toBeVisible();
});
test("no serious a11y violations on home", async ({ page }) => {
  await page.goto("/");
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""))).toEqual([]);
});
```

## .github/workflows/ci.yml
Pin every third-party action to a full commit SHA (shown here as tags for readability — replace with `uses: owner/action@<40-char-sha> # vX`; Dependabot keeps them current).
```yaml
name: CI
on:
  pull_request:
  push: { branches: [main] }
permissions: { contents: read }
concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }

env:
  NEXT_PUBLIC_SITE_URL: http://localhost:3000
  NEXT_PUBLIC_SUPABASE_URL: http://127.0.0.1:54321
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: ci-placeholder

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4          # pin to SHA
        with: { fetch-depth: 0 }           # docs:check diffs against base
      - uses: pnpm/action-setup@v4         # pin to SHA
      - uses: actions/setup-node@v4        # pin to SHA
        with: { node-version-file: .nvmrc, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm test:coverage            # fails if any metric < 95%
      - run: pnpm docs:check
        env: { DOCS_BASE_REF: "origin/${{ github.base_ref || 'main' }}" }
      - run: pnpm audit --prod --audit-level=high
      - run: pnpm build
      - uses: actions/upload-artifact@v4   # pin to SHA
        if: always()
        with: { name: coverage, path: coverage/ }

  e2e:
    runs-on: ubuntu-latest
    needs: verify
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version-file: .nvmrc, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm exec playwright install --with-deps chromium
      - run: pnpm build
      - run: pnpm test:e2e
      - uses: actions/upload-artifact@v4
        if: failure()
        with: { name: playwright-report, path: playwright-report/ }

  db:
    # Required once supabase/migrations exists.
    if: ${{ hashFiles('supabase/migrations/*.sql') != '' }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: supabase/setup-cli@v1        # pin to SHA
        with: { version: latest }
      - run: supabase start -x studio,imgproxy,inbucket,edge-runtime,logflare,vector
      - run: supabase db reset
      - run: supabase test db
      - name: RLS enabled on every public table
        run: |
          n=$(psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -tAc \
            "select count(*) from pg_tables where schemaname='public' and rowsecurity=false")
          test "$n" = "0" || { echo "Tables without RLS: $n"; exit 1; }
```
Branch protection on `main`: require `verify`, `e2e`, and `db` (once migrations exist) + 1 review; disallow force push.

If e2e needs an authenticated user, add a Supabase local stack to the `e2e` job (same steps as `db`), seed a test user in `supabase/seed.sql`, and sign in via the UI in a Playwright `setup` project.

## .github/dependabot.yml
```yaml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule: { interval: weekly }
    groups: { minor-and-patch: { update-types: [minor, patch] } }
  - package-ecosystem: github-actions
    directory: /
    schedule: { interval: weekly }
```
