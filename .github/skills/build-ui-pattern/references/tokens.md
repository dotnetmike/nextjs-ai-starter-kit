# Design tokens

Two files, upgrade-safe:
- `src/styles/tokens.core.css` — this sheet. Never edited per project.
- `src/styles/tokens.project.css` — overrides only (`:root { --primary: #...; }`). Brand changes go here.

`globals.css` maps them into Tailwind `@theme inline` (see start-new-project templates), so components use `bg-primary`, `shadow-md`, `rounded-xl`, etc.

## tokens.core.css
These values are this kit's own defaults (a neutral slate scale plus a teal brand colour). They are placeholders: set the real brand in `tokens.project.css`.
```css
:root {
  /* Brand */
  --primary: #0f766e;               /* teal; passes 4.5:1 on white */
  --primary-hover: #115e59;         /* one step darker */
  --primary-foreground: #ffffff;
  --primary-tint: rgb(15 118 110 / 0.10);   /* tinted bg for "tonal" variants */
  --primary-glow: rgb(15 118 110 / 0.20);
  --primary-ring: rgb(15 118 110 / 0.55);

  /* Status (defaults - confirm against brand) */
  --success: #20b77a;  --success-tint: rgb(32 183 122 / 0.10);
  --warning: #f5a524;  --warning-tint: rgb(245 165 36 / 0.12);
  --danger:  #e5484d;  --danger-tint:  rgb(229 72 77 / 0.10);
  --info:    #2a9df4;  --info-tint:    rgb(42 157 244 / 0.10);

  /* Text & surfaces */
  --body-color: #0f172a;
  --body-bg: #ffffff;
  --border-color: #e2e8f0;
  --placeholder-color: #64748b;

  /* Neutral scale (slate; 100 = lightest, 900 = darkest) */
  --gray-100: #f1f5f9; --gray-200: #e2e8f0; --gray-300: #cbd5e1;
  --gray-400: #94a3b8; --gray-500: #64748b; --gray-600: #475569;
  --gray-700: #334155; --gray-800: #1e293b; --gray-900: #0f172a;

  /* Dark surfaces (dark header/footer/sidebar) */
  --surface-dark: #0f172a;
  --backdrop-dark: #020617;
  --backdrop-light: #ffffff;
  --backdrop-opacity: 0.45;
  --backdrop-blur: 6px;

  /* Radius */
  --ds-radius-sm: 0.25rem;
  --ds-radius-base: 0.5rem;
  --ds-radius-lg: 0.75rem;
  --ds-radius-xl: 1rem;                /* dropdowns, modals, popovers */
  --ds-radius-pill: 9999px;

  /* Shadows - low-opacity slate, never pure black. */
  --ds-shadow-default: 0 1px 3px rgb(15 23 42 / 0.12), 0 1px 2px rgb(15 23 42 / 0.08);
  --ds-shadow-xs:     0 1px 2px rgb(15 23 42 / 0.06);
  --ds-shadow-sm:     0 2px 8px rgb(15 23 42 / 0.08);
  --ds-shadow-md:     0 6px 16px rgb(15 23 42 / 0.10);
  --ds-shadow-lg:     0 12px 32px rgb(15 23 42 / 0.14);
  --ds-shadow-xlg:    0 20px 48px rgb(15 23 42 / 0.20);
  --ds-shadow-subtle: 0 2px 6px rgb(15 23 42 / 0.05);
  --ds-shadow-focus:  0 0 0 4px var(--primary-glow);

  /* Controls */
  --control-py: 0.625rem;
  --control-px: 1rem;
  --control-py-sm: 0.4rem;  --control-px-sm: 0.75rem;
  --control-py-lg: 0.875rem; --control-px-lg: 1.5rem;

  /* Layout */
  --header-height: 72px;
  --z-header: 30;
  --z-sidebar: 40;
  --z-overlay: 50;
  --z-modal: 60;
  --z-toast: 70;
  --section-py: 72px;               /* mobile */
  --section-py-lg: 96px;            /* >= lg */
  --admin-content-p: 1.5rem;
  --container-max: 1280px;

  /* Typography */
  --font-size-base: 1rem;
  --line-height-base: 1.6;
  --heading-weight: 600;
  --heading-line-height: 1.25;
  --lead-size: 1.2rem;
  --lead-weight: 400;

  /* Motion */
  --duration-fast: 120ms;
  --duration-base: 200ms;
  --duration-medium: 240ms;
  --duration-slow: 450ms;
  --ease-standard: ease-out;
  --ds-ease-spring: cubic-bezier(0.22, 1.2, 0.36, 1);
  --reveal-distance: 32px;
}
```

## Usage rules
- Shadow intent: `shadow-xs/sm` resting cards, `shadow-md` raised cards/dropdowns, `shadow-lg` modals & hover targets, `shadow-xl` (xlg) emphasis, `shadow-subtle` subtle lists, `shadow` (default) buttons.
- Hover shadow pattern: resting `shadow-sm` → hover `shadow-lg` + `-translate-y-0.5`, `duration-200`.
- Text colors: body `text-foreground`; secondary `text-gray-700`; muted `text-gray-600`; never pure black.
- Backgrounds: page `bg-background`; alt sections `bg-gray-100`; tinted `bg-primary-tint`.
- Backdrop: `bg-[var(--backdrop-dark)]/[.45] backdrop-blur-[6px]` — wrap in a `.backdrop` utility in globals once rather than repeating.
- Dark mode is **not** in the first scaffold; if added, define `[data-theme="dark"]` overrides in `tokens.project.css`.
