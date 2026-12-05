# Layout shells

## Site shell — `(site)/layout.tsx`
```tsx
<SiteHeader mode={["sticky"]} tone="light" nav={siteNav} cta={<Button size="sm">Get started</Button>} />
<main id="main">{children}</main>
<SiteFooter tone="dark" />
<ScrollToTop />
<CookieConsent />
```
Include a "Skip to content" link targeting `#main`.

### `SiteHeader` props
- `mode: Array<"static" | "sticky" | "reveal" | "overlay">` (default `["static"]`)
  - `sticky`: fixed to top, always visible; adds `shadow-sm` + white background once scrolled > 10px.
  - `reveal`: hides on scroll down, shows on scroll up (after passing header height).
  - `overlay`: sits over the hero (absolute, transparent background, light text if `tone="transparent-dark"`); becomes solid when sticky/reveal and scrolled.
  - Valid combos: `overlay+sticky`, `overlay+reveal`. **If both `sticky` and `reveal` are set, `sticky` wins** (log a dev warning).
- `tone: "light" | "dark" | "color" | "transparent" | "transparent-dark"` — color uses primary background.
- `layout: "default" | "centered" | "floating" | "bottom"` — centered: logo middle, nav split; floating: inset `rounded-xl shadow-md` bar with margin from top; bottom: header sits below a full-height hero and sticks when reached.
- `nav`: typed tree `{ label, href?, children?, mega?: { columns } }` — renders dropdowns, mega menus, deep submenus via `NavMenu`; collapses into an `Drawer` below `lg`.
- Height `--header-height` (72px); `z-[var(--z-header)]`. When not overlay, reserve space so content doesn't jump.

### `SiteFooter` props
`tone: "dark" | "light" | "image"`, `bgImage?`, `columns` (link groups), `newsletter?`, `social?`, `legal` (copyright, privacy, terms).

## Admin shell — `(admin)/admin/layout.tsx`
Server layout calls `await requireUser()` (and `requireRole("admin")` if roles are used) before rendering.
```
┌ AdminSidebar (sticky, full height, 260px; collapsible to 72px icons) ┐┌ AdminHeader (sticky, 64–80px) ┐
│ logo, nav groups, badges, user card at bottom                        ││ search, notifications, user menu│
│                                                                      │├─────────────────────────────────┤
│                                                                      ││ content: p-[var(--admin-content-p)] bg-gray-100 │
```
- `AdminSidebar` props: `tone: "light" | "dark" | "color"`, `variant: "static" | "floating"` (floating = inset `rounded-xl shadow-md` with margin), `collapsed` (persisted in a cookie so SSR renders the right width), nav items with icons, active state from `usePathname()`. Below `lg` it becomes an `Drawer`.
- `AdminHeader`: sticky, white, `shadow-xs`, page title slot + breadcrumbs, `SearchSuggest`, notifications popover, `DropdownMenu` user menu (profile, settings, sign out via Server Action).
- Content cards use `Card elevation="xs"`; tables inside cards.
- Admin apps (add only when needed, each its own route under `(admin)/admin/`): `chat`, `files`, `kanban` (@dnd-kit), `projects`, `ecommerce/orders`, `ecommerce/products`, `customers`, `settings`.

## Auth screens — `(auth)/`
Pages: `sign-in`, `sign-up`, `forgot-password`, `reset-password`, `two-step` (OTP 6 inputs with auto-advance + paste). Two layouts via a prop on `AuthLayout`:
- `basic`: centered card (max-w-md, `shadow-lg`, `rounded-xl`) on `bg-gray-100`.
- `cover`: split screen — form on one side, full-height brand image/gradient panel with quote on the other (hidden below `lg`).
All submit via Server Actions → Supabase Auth; errors inline + toast.

## Error & status pages
`ErrorPage` pattern used by `not-found.tsx` (404), `error.tsx`/`global-error.tsx` (500), `maintenance/page.tsx`: centered Section, large primary-tint numeral or illustration, heading, lead text, primary action + ghost "Back home". Maintenance can be toggled by an env flag checked in `proxy.ts` (rewrite to `/maintenance`).

## Sections
Use `Section` + `Container` for every page block; alternate `tone="default"` and `tone="muted"`; headings: eyebrow (small uppercase primary) + h2 + lead (300 weight, gray-700) centered max-w-2xl.
