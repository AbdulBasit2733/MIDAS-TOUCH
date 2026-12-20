# A.F.E Mobile — Redesign Plan & Execution Record

## Approved Direction

**Direction C — Sophisticated Native (Executive Indigo)**
- Light + Dark mode (automatic system appearance via `useTheme()`).
- Keep persistent `AppHeader` (left A.F.E logo + right user name & email) on all 4 tabs.
- Keep `@expo/vector-icons` (`Ionicons`) — zero new icon/UI library bloat.
- Preserve 100% of `/api/v1/*` APIs, Redux state, validation, routes, and Google Play compliance.

## Execution Phases

| Phase | Scope | Status |
| --- | --- | --- |
| 1–4 | Skill discovery, codebase audit, pattern research, 3 directions proposal & approval | Done |
| 5 | `theme.ts` Light/Dark tokens, `useTheme()`, `Poppins-SemiBold` font loading, `tailwind.config.js`, `app.json` | Done |
| 6a | All shared UI & layout primitives (`AppCard`, `AppButton`, `AppInput`, `Badge`, `ChipGroup`, `AppCheckbox`, `SearchBar`, `Skeleton`, `EmptyState`, `ConfirmModal`, `ErrorBoundary`, `ScreenContainer`, `SectionHeader`, `AppHeader`) + navigation layouts | Done |
| 6b | Feature components (`SessionCard`, `TutorialCard`, `RegisteredSessionCard`, `SessionFilterSheet`, `PortfolioEditors`, `ProfileComponents`, `NativeVideoPlayerView`, `YouTubePlayerView`) | Done |
| 6c | All 13 screens (Auth, Tabs, Secondary forms & Watch Tutorial) | Done |
| 12 | TypeScript, lint, `expo-doctor`, static hygiene audit, Android Hermes export | Done (see `docs/visual-qa.md`) |
| 13 | Documentation (`ui-ux-audit.md`, `design-system.md`, `redesign-plan.md`, `component-guidelines.md`, `visual-qa.md`) | Done |

## Key Engineering Decisions

1. **Inline `colors.*` from `useTheme()` over static NativeWind surface/text classes** so runtime Light/Dark transitions update every surface, border, icon, and text node instantaneously without flashing or stale light colors.
2. **Pure `flex: 1` + spacer `FlatList` grid** on both `Sessions` and `Tutorials`: pads the final row with invisible spacer slots so `numColumns` (2/3/4) never wraps or overflows due to scrollbar width or pixel rounding.
3. **Sticky bottom bars** on `Session Registration` and `Edit Profile` using `useSafeAreaInsets().bottom` and `shadows.bar` so primary actions remain reachable regardless of scroll position.
4. **Enum contract fix** caught by `tsc --noEmit` in `app/(tabs)/index.tsx`: quick filter values match `SessionMode` (`"Online" | "Offline"`) and `SessionType` (`"NORMAL" | "DDFPL"`) exactly.
