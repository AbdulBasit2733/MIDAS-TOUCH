# Design System Rules — `afe-admin` (60-30-10 Indigo + shadcn `base-nova`)

## 1. Stack & Primitive Rules

`afe-admin` uses:
- **Next.js 16 + Tailwind CSS v4** (`@theme inline` in `src/app/globals.css`)
- **shadcn `base-nova`** built on **`@base-ui/react`** (NOT Radix UI!)
- **Icons:** `@phosphor-icons/react` (no emojis as UI icons; no mixing icon libraries)
- **Toasts:** `sonner`
- **Charts:** `recharts`

> **CRITICAL — Base UI v1 Rules:**
> - `@base-ui/react` does **NOT** support `asChild`. Use `render={<Link href="..." />}` instead.
> - `<DropdownMenuLabel>` MUST always be nested inside `<DropdownMenuGroup>` (otherwise Base UI throws error `#31: MenuGroupContext is missing`).

## 2. 60-30-10 Indigo Color System (Approved Brand Palette)

| Share | Role | Light Mode (OKLCH) | Dark Mode (OKLCH) | Usage |
|---|---|---|---|---|
| **60%** | Dominant Canvas | `oklch(0.986 0.004 265)` | `oklch(0.140 0.018 265)` | Background canvas, open whitespace, table bodies |
| **30%** | Secondary Surfaces | Cards `oklch(1 0 0)`, Sidebar `oklch(0.962 0.010 265)`, Border `oklch(0.905 0.013 265)` | Cards `oklch(0.188 0.022 265)`, Sidebar `oklch(0.165 0.020 265)` | Cards, sidebar shell, headers, muted wells, borders |
| **10%** | Focused Indigo Accent | `--primary`: `oklch(0.455 0.205 266)` (~`#4338CA`) | `--primary`: `oklch(0.64 0.185 266)` | Primary CTAs, active nav indicator, focus rings, hero KPI badge, primary chart series |

**Supporting Chart & Semantic Tokens:**
- `--chart-1`: Deep Indigo (`oklch(0.48 0.20 266)` light / `0.66` dark)
- `--chart-2`: Emerald (`oklch(0.58 0.15 162)` light / `0.66` dark)
- `--chart-3`: Sky-Teal (`oklch(0.56 0.12 220)` light / `0.66` dark)
- `--chart-4`: Amber (`oklch(0.70 0.15 75)` light / `0.76` dark)
- `--chart-5`: Cool Slate (`oklch(0.54 0.035 262)` light / `0.66` dark)
- `--success` / `--warning` / `--destructive` for semantic states only.

**Discipline:** Never flood entire backgrounds or multiple cards with indigo. Reserve `--primary` strictly for the 10% focal points so hierarchy stays calm and executive. Never hardcode raw `#hex` colors in components.

## 3. Typography & Numbers

- **Body (`--font-sans`):** `Geist` (`14px`–`16px`, `line-height: 1.5`)
- **Headings (`--font-heading`):** `Public Sans` (tight tracking `-0.02em`)
- **Codes / IDs (`--font-mono`):** `Geist Mono`
- Always apply `tabular-nums` on INR currency (`₹`), counts, percentages, and table figures.

## 4. Layout, Components & States

- Reuse shared building blocks: `<PageHeader />`, `<StatCard />`, `<EmptyState />`, `<MediaUploader />`.
- Responsive from `320px` to `1440px` with zero horizontal page overflow; tables sit inside `overflow-x-auto`.
- Reserve explicit image/chart heights (`aspect-video`, `h-72`) to prevent CLS.
- Every data screen implements: Loading (skeleton), Empty (`<EmptyState />`), Error (retry CTA), Populated.
- Every destructive action uses `AlertDialog` (never `window.confirm`).
- Respect `prefers-reduced-motion`.
