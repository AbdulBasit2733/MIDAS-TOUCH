# A.F.E Mobile — UI/UX Audit

> Target app: `A.F.E-App/` (Academy of Financial Engineering — `com.dev.abdulbasit.afe.v2`)
> Audited stack: Expo SDK `58.1.4`, React Native `0.88.2`, React `19.3.0`, TypeScript `6.0.3`, React Compiler enabled, CNG.

## 1. Product Identity & Primary Journeys

A.F.E is an adult Indian financial literacy workshop & education app backed by `afe-admin/` (Next.js 16 + MongoDB).

1. **Authentication:** Sign up (with email verification), sign in, forgot password, legal policy review.
2. **Session Discovery:** Search and filter upcoming **Standard (`NORMAL`)** and **DDFPL** workshops across `Online` and `Offline` modes.
3. **Enrollment & Rescheduling:** Choose a date/time slot, apply promo code (paid new registrations), enter phone & optional financial/KYC fields (Aadhar/PAN encrypted server-side), manage insurance & investment rows.
4. **Bookings Tracking:** View registered workshops, payment status (`Paid` / `Pending` / `Failed`), and reschedule slots.
5. **Video Tutorials:** Browse, search, sort (`Newest` / `Oldest`), and watch YouTube or direct video lessons.
6. **Profile & Compliance:** Inspect masked optional IDs, edit profile details (Android System Photo Picker), view hosted Privacy/Terms pages, or permanently delete account in-app.

## 2. Skills Activated

All skills were already installed locally (no third-party packages added):

- `expo-native-ui`, `expo-design-system`, `expo-router`, `expo-animation`, `expo-ui` (advisory)
- `ui-ux-pro-max` (adopted Minimalism/Swiss hierarchy, `FlatList` virtualization, contrast/form rules; rejected Claymorphism/Comic Neue and `#8B5CF6` violet)
- `hallmark`, `impeccable` (`craft-floor.md`), `ponytail`, `astryx` (token discipline only)

## 3. Issues Found & Resolved in Direction C Redesign

| Area | Prior Gap | Resolution |
| --- | --- | --- |
| Theme / Dark Mode | Light-only hardcoded surfaces & `StatusBar`; static Tailwind classes blocked dark mode | Added semantic `LIGHT_COLORS` / `DARK_COLORS`, `useTheme()` hook, `userInterfaceStyle: "automatic"`, dynamic `StatusBar` |
| Typography | `Poppins-SemiBold.ttf` sat unused on disk | Registered in `app.json` + loaded in `app/_layout.tsx` + added `poppins-semibold` token |
| `Sessions` (`app/(tabs)/index.tsx`) | No quick inline filters (sheet-only) | Added scrollable compact filter chips (`All`, `Online`, `Offline`, `Standard`, `DDFPL`) below search |
| `Tutorials` (`app/(tabs)/tutorials.tsx`) | Used legacy pixel `cardWidth` math + `onLayout` loop | Migrated to pure `flex: 1` + spacer `FlatList` grid + `TutorialCardSkeleton` |
| `My Bookings` (`app/(tabs)/registered.tsx`) | No status filtering | Added `All` / `Paid` / `Pending` / `Failed` segmented filter chips |
| `Profile` (`app/(tabs)/profile.tsx`) | Loud red full-width Delete Account button; double top borders | Grouped Settings-style rows with `hairlineWidth` dividers, `isFirst`, and understated destructive `Delete Account` row |
| `Register` (`app/(auth)/register.tsx`) | No real-time password requirement feedback | Added live inline password checklist (`8+ characters`, `Uppercase`, `Lowercase`, `Number`, `Symbol`) |
| `Forgot Password` (`app/(auth)/forgot_password.tsx`) | Redirected away immediately without confirmation screen | Added sent confirmation state with email echo + `Back to Sign In` / `Try another email` |
| `Terms & Privacy` (`app/(auth)/terms_agree.tsx`) | Three stacked full-width outline buttons | Consolidated into grouped link rows with external/chevron affordances |
| `Session Registration` (`app/(screens)/form.tsx`) | Primary CTA scrolled off-screen | Added sticky bottom checkout bar showing live `₹finalPrice` (with struck-through base fee on coupon) + action button |
| `Edit Profile` (`app/(screens)/index.tsx`) | `Save Profile` scrolled off-screen | Added sticky bottom `Save Profile` bar respecting `useSafeAreaInsets().bottom` |
| `Watch Tutorial` (`app/(screens)/watch_tutorial.tsx`) | Video player lacked dark framing harmony | Added full-bleed `colors.mediaBg` theater band around the 16:9 player |
| Token Hygiene | Static `COLORS` imports and `Alert.alert` in editors | Zero hardcoded `#hex` outside `theme.ts` / `global.css`, zero `Alert.alert`, zero legacy `elevation:` / `shadowColor:` |

## 4. Play Store Compliance Preserved

- No `READ_CONTACTS` / `expo-contacts` or `READ_MEDIA_IMAGES` (uses Android System Photo Picker).
- `ndkVersion: "28.0.13004108"` and `enable16kPages: true`.
- Optional masked Aadhar / PAN fields.
- In-app `Delete Account` confirmation flow (`DELETE` keyword gate) plus hosted Privacy Policy, Terms of Service, and web deletion URLs.
