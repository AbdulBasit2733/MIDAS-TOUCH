# A.F.E Mobile — Component Guidelines

## 1. Theming Rules

- Always read colors and shadows from `const { colors, shadows, isDark } = useTheme();` inside React components.
- Never hardcode `#hex` values outside `src/config/theme.ts` and `global.css`.
- Never use static light NativeWind surface/text classes (`bg-surface`, `text-ink`, `bg-canvas`, `border-border`) on screens that must support Dark Mode.
- Never use legacy `elevation:` or `shadowColor:`; use `boxShadow: shadows.card | raised | bar | header`.

## 2. Layout & Grid Rules

- Wrap top-level non-tab screens in `<ScreenContainer>` (default `edges={["top"]}`).
- On screens with a **sticky bottom bar**, use `ScreenContainer edges={["top"]}` and apply `paddingBottom: Math.max(insets.bottom, SPACING.md)` inside the sticky bar so safe-area insets are never doubled.
- On tab screens inside `(tabs)/_layout.tsx`, use `<ScreenContainer edges={[]}>` because the header & tab bar own top/bottom insets.
- For multi-column `FlatList` grids (`Sessions`, `Tutorials`):
  - Compute `numColumns` from `BREAKPOINTS` (`2` phone, `3` tablet ≥600, `4` desktop ≥900).
  - Pad the last row with `{ kind: "spacer", id }` items so every row has exactly `numColumns` slots.
  - Wrap each slot in `<View style={{ flex: 1, minWidth: 0, paddingHorizontal: halfGap }}>` inside `contentContainerStyle={{ paddingHorizontal: sidePad - halfGap }}`.
  - Keep `overflow: "hidden"` on an **inner** `View` inside cards so `boxShadow` is never clipped.

## 3. Shared Component Contracts

| Component | Key Props | Notes |
| --- | --- | --- |
| `AppCard` | `variant?: "elevated" \| "outlined" \| "tinted"`, `padded?: boolean` | Use `padded={false}` for grouped row lists (`InfoRow`, `ActionRow`). |
| `AppButton` | `variant`, `size`, `loading`, `fullWidth`, `haptic` | Uses `Poppins-SemiBold`, `scale: 0.98` press feedback, Android ripple, light haptic. |
| `AppInput` | `label`, `helperText`, `error`, `leftIcon`, `isPassword`, `rightSlot` | Pass `palette: colors` when calling `getInputSurfaceStyle()` directly. |
| `ChipGroup` | `options`, `value`, `onChange`, `scrollable`, `equalWidth`, `compact` | `compact` renders rounded pill chips for quick filters & segmented status filters. |
| `Badge` | `label`, `tone`, `size` | Status pill without decorative dots. |
| `Skeleton` / `SessionCardSkeleton` / `TutorialCardSkeleton` | `style?` | UI-thread Reanimated shimmer with `ReduceMotion.System`. |
| `ConfirmModal` | `visible`, `title`, `description`, `destructive`, `confirmDisabled`, `loading` | Replaces all native `Alert.alert` confirmations. |
| `InfoRow` | `icon`, `label`, `value`, `tabular?`, `isFirst?` | Always pass `isFirst` on the first row inside a card to avoid a double top border. |
| `SessionCard` / `TutorialCard` | `session`/`tutorial`, `compact?`, `isRegistered?`, `onPress` | Pure `flex: 1, width: "100%"` — never accepts fixed pixel width props. |
