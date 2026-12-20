# A.F.E Mobile — Design System (Direction C: Sophisticated Native)

> Source of truth: `A.F.E-App/src/config/theme.ts` and `A.F.E-App/src/hooks/use-theme.ts`.
> Aligns with `afe-admin`'s **60-30-10 Executive Indigo** palette while supporting automatic system **Light + Dark** mode (`app.json`: `"userInterfaceStyle": "automatic"`).

## 1. Color Tokens

| Role | Light | Dark | Usage |
| --- | --- | --- | --- |
| `canvas` | `#F2F4F8` | `#0B1020` | Screen background (60%) |
| `surface` | `#FFFFFF` | `#131A2E` | Cards, inputs, bottom bars |
| `elevated` | `#FFFFFF` | `#1B243D` | Bottom sheets, modals |
| `surfaceMuted` | `#F8FAFC` | `#0F1526` | Pressed states, disabled inputs, unmet checklist pills |
| `border` | `#E2E8F0` | `#232E4A` | Input & outline borders |
| `borderStrong` | `#CBD5E1` | `#314063` | Strong outlines |
| `separator` | `#E2E8F0` | `#232E4A` | Hairline row dividers |
| `ink` | `#0F172A` | `#F1F5F9` | Primary headings & titles |
| `inkSecondary` | `#334155` | `#CBD5E1` | Body & secondary text |
| `inkMuted` | `#475569` | `#94A3B8` | Labels, metadata, captions |
| `inkSubtle` | `#64748B` | `#7C8BA1` | Placeholders, disabled icons |
| `primary` | `#4338CA` | `#818CF8` | Primary brand accent (10% Indigo) |
| `primarySoft` | `#EEF2FF` | `#1E2650` | Active pill/chip tint, icon badges |
| `primaryBorder` | `#C7D2FE` | `#3730A3` | Tinted borders |
| `onPrimary` | `#FFFFFF` | `#0B1020` | Text/icons on primary fill |
| `success` / `successSoft` / `successInk` | `#059669` / `#ECFDF5` / `#065F46` | `#34D399` / `#0B2E26` / `#A7F3D0` | Paid status, verified badge, met password rules |
| `warning` / `warningSoft` / `warningInk` | `#D97706` / `#FFFBEB` / `#92400E` | `#FBBF24` / `#2D210B` / `#FDE68A` | Pending status, DDFPL notice |
| `danger` / `dangerSoft` / `dangerInk` | `#DC2626` / `#FEF2F2` / `#991B1B` | `#F87171` / `#311519` / `#FECACA` | Failed status, form errors, delete actions |
| `info` / `infoSoft` / `infoInk` | `#0284C7` / `#F0F9FF` / `#075985` | `#38BDF8` / `#0C2538` / `#BAE6FD` | Online mode badge, current slot |
| `mediaBg` | `#0B1020` | `#050811` | Video player theater frame |

> No violet (`#8B5CF6`) accents are used anywhere.

## 2. Typography (Static Poppins Weights)

Loaded via `expo-font` in `app/_layout.tsx` and declared in `app.json`:
`Poppins-Regular`, `Poppins-Medium`, `Poppins-SemiBold`, `Poppins-Bold`, `Poppins-ExtraBold`.

| Token | Font | Size / Line Height | Tracking |
| --- | --- | --- | --- |
| `display` | `Poppins-Bold` | `26 / 32` | `-0.4` |
| `screenTitle` | `Poppins-Bold` | `22 / 28` | `-0.3` |
| `sectionTitle` | `Poppins-SemiBold` | `15 / 21` | `0` |
| `cardTitle` | `Poppins-SemiBold` | `14 / 19` | `0` |
| `bodyLarge` | `Poppins-Regular` | `15 / 22` | `0` |
| `body` | `Poppins-Regular` | `14 / 20` | `0` |
| `bodySmall` | `Poppins-Regular` | `12.5 / 18` | `0` |
| `label` | `Poppins-Medium` | `12 / 16` | `0` |
| `caption` | `Poppins-Regular` | `11 / 15` | `0` |
| `button` | `Poppins-SemiBold` | `14 / 18` | `0` |
| `navLabel` | `Poppins-Medium` | `11 / 14` | `0` |
| `numericLg` | `Poppins-Bold` | `20 / 24` | `tabular-nums` |
| `numeric` | `Poppins-SemiBold` | `14 / 18` | `tabular-nums` |

Always set `fontVariant: ["tabular-nums"]` on INR prices, counts, and formatted dates.

## 3. Spacing, Radius & Elevation

- **Spacing (4dp/8dp grid):** `xs: 4`, `sm: 8`, `md: 12`, `lg: 16`, `xl: 20`, `2xl: 24`, `3xl: 32`, `4xl: 48`.
- **Radius (`borderCurve: "continuous"`):** `sm: 8`, `md: 12`, `lg: 16`, `xl: 20`, `sheet: 24`, `full: 9999`.
- **Shadows:** Modern CSS `boxShadow` strings (`LIGHT_SHADOWS` / `DARK_SHADOWS`) — `card`, `raised`, `bar`, `header`. Never mix legacy `elevation:` / `shadowColor:`.
- **Responsive Breakpoints (`BREAKPOINTS`):**
  - `compact`: `360` (tightens horizontal padding to `12dp` and grid gutter to `10dp`)
  - `tablet`: `600` (3-column grids)
  - `desktop`: `900` (4-column grids)
  - `maxContent`: `1120` · `maxForm`: `720` · `maxMedia`: `880`
