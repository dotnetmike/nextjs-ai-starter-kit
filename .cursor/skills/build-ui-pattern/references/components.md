# Component catalog (original API)

Look & feel (the kit's own default, meant to be replaced per brand): calm and uncluttered. Generous padding, roomy controls, rounded overlays, low-contrast slate shadows, tinted "tonal" surfaces that fill in on hover, small eased lifts. Everything token-driven.

Legend: **[S]** Server Component OK · **[C]** needs `"use client"` · **(R)** wraps a Radix primitive.

## Reference implementation: Button [S]
Use this as the style template for every cva component.
```tsx
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap select-none " +
  "rounded-md transition-[background-color,color,box-shadow,transform] duration-200 ease-standard " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 " +
  "disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        solid: "bg-primary text-primary-foreground shadow hover:bg-[var(--primary-hover)]",
        tonal: "bg-primary-tint text-primary hover:bg-primary hover:text-primary-foreground",
        "tonal-static": "bg-primary-tint text-primary",
        outline: "border border-primary text-primary hover:bg-primary hover:text-primary-foreground",
        ghost: "text-gray-700 hover:bg-gray-200",
        link: "text-primary underline-offset-4 hover:underline px-0",
      },
      tone: { primary: "", gray: "", danger: "", success: "" }, // compoundVariants map tone→color tokens
      size: {
        sm: "px-[var(--control-px-sm)] py-[var(--control-py-sm)] text-sm",
        md: "px-[var(--control-px)] py-[var(--control-py)] text-base",
        lg: "px-[var(--control-px-lg)] py-[var(--control-py-lg)] text-lg",
        icon: "size-11 p-0",
      },
      shape: { default: "", pill: "rounded-full", circle: "rounded-full aspect-square p-0" },
      hoverLift: {
        none: "",
        top: "motion-safe:hover:-translate-y-0.5",
        bottom: "motion-safe:hover:translate-y-0.5",
        left: "motion-safe:hover:-translate-x-0.5",
        right: "motion-safe:hover:translate-x-0.5",
        zoom: "motion-safe:hover:scale-[1.03]",
      },
      shadow: { true: "", false: "shadow-none" },
    },
    defaultVariants: { variant: "solid", size: "md", shape: "default", hoverLift: "none", shadow: true },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

/** Button. variant: solid|tonal|tonal-static|outline|ghost|link · size: sm|md|lg|icon ·
 *  shape: default|pill|circle · hoverLift: none|top|right|bottom|left|zoom · shadow: boolean.
 *  Icon-only buttons (size="icon") must have aria-label. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, tone, size, shape, hoverLift, shadow, asChild, loading, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp ref={ref} aria-busy={loading || undefined}
        className={cn(buttonVariants({ variant, tone, size, shape, hoverLift, shadow }), className)} {...props}>
        {loading ? <Spinner size="sm" aria-hidden /> : null}
        {children}
      </Comp>
    );
  },
);
Button.displayName = "Button";
export { buttonVariants };
```
(`Spinner` from `ui/spinner`.) Add `tone` compoundVariants for danger/success/gray using their tokens.

**ButtonToggle [C]** — `pressed` / `onPressedChange`, `aria-pressed`; optional `pressedChildren` to swap label/icon. Group variant for segmented choice (`role="radiogroup"`).

## Containers
| Component | Key props | Look |
|---|---|---|
| `Container` [S] | `size: sm|md|lg|xl|fluid` | centred, `max-w-[var(--container-max)]`, side padding 15px mobile → 24px lg |
| `Section` [S] | `tone: default|muted|primary-tint|dark|image`, `spacing: none|sm|default|lg`, `bgImage?`, `overlay?` | `py-[var(--section-py)] lg:py-[var(--section-py-lg)]` |
| `Card` [S] + `CardHeader/CardBody/CardFooter/CardImage` | `elevation: none|xs|sm|md|lg`, `hover: none|shadow|lift`, `bordered` | `rounded-lg bg-white`, default `shadow-sm`, `hover="lift"` → `hover:shadow-lg hover:-translate-y-1 duration-200` |
| `CardTabs` [C](R) | tabs rendered inside `CardHeader` | underline tabs, primary active indicator |
| `Divider` [S] | `label?`, `orientation` | `border-border`, centered label in gray-600 |

## Forms
All controls share `--control-py/px`, `rounded-md`, `border-border`, `bg-white`, placeholder token, and the **focus ring glow**: `focus:border-[var(--primary-ring)] focus:shadow-focus focus:outline-none`.
| Component | Notes |
|---|---|
| `Input` [S] | `size sm|md|lg`, `invalid` → danger border + `aria-invalid` |
| `Textarea`, `Select` (native) [S] | same metrics; custom chevron via background icon token |
| `Checkbox`, `Switch` [C](R) | 1.15rem box, primary when checked, focus glow |
| `RadioGroup` [C](R) | |
| `Range` [C] | native `input[type=range]` styled with primary thumb |
| `InputGroup` [S] | prefix/suffix addons (text, icon, button), shared border |
| `FloatingLabelInput` [S] | label sits inside, floats above on focus/filled (`peer-placeholder-shown`) |
| `FormField` [S] | `label`, `description`, `error`; wires `id`, `aria-describedby` |
| `CheckAll` [C] | `useCheckGroup(items)` hook → `{ allChecked, indeterminate, toggleAll, toggle, selected }` |
| `SearchSuggest` / `InputSuggest` [C] | debounced (250ms) fetch to a route handler or server action, listbox pattern (`role="combobox"`), keyboard nav, abort stale requests |
| `FileUpload` [C] | drag & drop, client-side type/size precheck, per-file progress bar (XHR or signed-upload progress), server re-validates |
Validation states: `invalid` (danger border + message), `valid` (success border, optional). Errors announced via `aria-live="polite"`.

## Feedback
| Component | Notes |
|---|---|
| `Alert` [S] | `tone`, `variant: tonal|solid|outline`, optional icon + dismiss [C] |
| `Toaster` + `toast()` [C] | `sonner` styled: white, `rounded-xl`, `shadow-lg`; tone icons. `<ToastOnLoad message tone />` fires once on mount (e.g. after redirect, read from search param or flash cookie) |
| `Spinner` [S] | `size`, `tone`; `role="status"` + sr-only label |
| `Progress` [S] | `value`, `tone`, `striped?`, `animated?` (motion-safe) |
| `Badge` [S] | `variant: solid|tonal|outline`, `shape: default|pill`, `tone` |
| `Avatar` + `AvatarGroup` [S] | image/initials, sizes xs–xl, status dot, overlap group |
| `Rating` [S]/[C] | read-only stars or input (radio group) |
| `Skeleton` [S] | gray-200 pulse placeholder (motion-safe) |

## Navigation
| Component | Notes |
|---|---|
| `SiteHeader` [C] | see layouts.md for `mode` |
| `NavMenu` [C](R NavigationMenu) | dropdowns and **mega dropdown** (multi-column panel, `rounded-xl shadow-lg`), deep (nested) submenus; hover-open on desktop with intent delay, click on touch |
| `DropdownMenu` [C](R) | `closeOnOutsideClick` (default true; set false for menus containing forms/filters) and `closeOnSelect` props |
| `Breadcrumbs` [S] | `nav[aria-label=Breadcrumb]`, chevron separators, last item `aria-current="page"` |
| `Tabs` [C](R) | `variant: underline|pills|tonal` |
| `Pagination` [S] | links built from search params; prev/next + numbered, tinted active |
| `Drawer` [C](R Dialog) | `side: start|end|top|bottom`, backdrop token, used for mobile nav and filters |
| `AdminSidebar` [C] | see layouts.md |

## Overlays
| Component | Notes |
|---|---|
| `Modal` [C](R Dialog) | `size: sm|md|lg|xl|full`, `centered`, `staticBackdrop` (no close on outside click/Esc only via button), `rounded-xl shadow-lg`, backdrop token. Content: children (server-rendered and passed in) or `load={async () => ...}` with Suspense/skeleton for client fetch. Prefer **intercepting + parallel routes** (`@modal/(.)item/[id]`) for URL-addressable modals |
| `VideoModal` [C] | `src` YouTube (use `youtube-nocookie.com`), Vimeo, or local `<video>`; iframe only mounted when open; stops on close |
| `ConfirmDialog` [C](R AlertDialog) | `title`, `description`, `confirmLabel`, `tone="danger"`, `onConfirm` (async → loading state). `useConfirm()` hook returns `confirm(opts): Promise<boolean>` for imperative use before destructive Server Actions |
| `Popover`, `Tooltip` [C](R) | `rounded-xl shadow-md`, small arrow, 150ms fade |

## Content blocks (patterns/)
`Hero` (variants: centered, split, image, video-bg), `FeatureGrid`, `ImageStack` (layered images, `align: start|end`, back image offset + `shadow-lg`), `ProcessSteps` (numbered circles in primary-tint joined by a line), `Timeline` (vertical, dot + date), `Thumbnail` (image with hover zoom), `Stats` (with `CountUp`), `PricingTable`, `Testimonials`, `LogoCloud`, `CTA`, `FAQ` (accordion), `ContactForm`, `CookieConsent`, `ErrorPage` (404/500/maintenance), `Countdown`.

## Data
- `Table` [S]: `hover`, `striped`, `compact`, sticky header; responsive wrapper; header text gray-600 uppercase small.
- `DataTable` [C]: only when needed — `@tanstack/react-table` + our `Table`, server-side pagination/sort via search params.
- Heavy widgets, **only when a screen needs them, `next/dynamic` on that route**: charts (`recharts` or `chart.js`), calendar (`@fullcalendar/react` or `react-day-picker` for pickers), maps (`maplibre-gl`/`react-leaflet`), rich editor (`tiptap`), slider/carousel (`embla-carousel-react`), gallery/lightbox (`yet-another-react-lightbox`), sortable/kanban (`@dnd-kit`). Style them with tokens.

## Behaviour hooks (src/components/motion or src/hooks)
| Hook / component | Purpose |
|---|---|
| `useScrollDirection({ threshold })` | `"up" | "down"` + `atTop` for header reveal |
| `useInView(ref, { once, rootMargin, threshold })` | IntersectionObserver |
| `usePrefersReducedMotion()` | matchMedia |
| `useDebouncedValue(value, ms)` | suggest inputs |
| `useCountdown(target)` | Countdown patterns |
| `useAutoHide(ms)` | auto-dismiss banners/alerts |
| `useCheckGroup(items)` | check-all |
| `useConfirm()` | confirm-before-action |
| `ScrollToTop` [C] | appears after 400px scroll, circle tonal button bottom-end, smooth scroll (instant if reduced motion) |
| `LazyImage` | just `next/image` (lazy by default); `priority` only for LCP hero |

## Forms without reload (standard pattern)
```tsx
// src/server/actions/contact.ts
"use server";
import { z } from "zod";
const schema = z.object({ email: z.string().email(), message: z.string().min(10).max(2000) });
export type ActionResult = { ok: boolean; message?: string; fieldErrors?: Record<string, string[]> };
export async function sendContact(_: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors };
  // ...authorize if needed, write, revalidatePath()
  return { ok: true, message: "Thanks — we'll be in touch." };
}
```
Client form uses `useActionState(sendContact, { ok: false })`, shows `fieldErrors` inline via `FormField`, and fires `toast.success/error` in an effect when state changes. Submit button shows `loading` from `useFormStatus()`.
