/**
 * Centralized Design System — Direction C: Sophisticated Native (Executive Indigo).
 * Unified 60-30-10 Indigo palette aligned with afe-admin, supporting Light & Dark themes.
 */
export interface ThemeColors {
  canvas: string;
  surface: string;
  elevated: string;
  surfaceMuted: string;
  border: string;
  borderStrong: string;
  separator: string;

  ink: string;
  inkSecondary: string;
  inkMuted: string;
  inkSubtle: string;
  disabled: string;

  primary: string;
  primaryHover: string;
  primaryLight: string;
  primarySoft: string;
  primaryBorder: string;
  onPrimary: string;

  success: string;
  successSoft: string;
  successBorder: string;
  successInk: string;

  warning: string;
  warningSoft: string;
  warningBorder: string;
  warningInk: string;

  danger: string;
  dangerSoft: string;
  dangerBorder: string;
  dangerInk: string;

  info: string;
  infoSoft: string;
  infoBorder: string;
  infoInk: string;

  mediaBg: string;
  onDark: string;
  scrim: string;
  hairline: string;
  ripple: string;
  rippleOnPrimary: string;
  dangerRipple: string;
}

export const LIGHT_COLORS: ThemeColors = {
  canvas: "#F2F4F8",
  surface: "#FFFFFF",
  elevated: "#FFFFFF",
  surfaceMuted: "#F8FAFC",
  border: "#E2E8F0",
  borderStrong: "#CBD5E1",
  separator: "#E2E8F0",

  ink: "#0F172A",
  inkSecondary: "#334155",
  inkMuted: "#475569",
  inkSubtle: "#5B6B80",
  disabled: "#94A3B8",

  primary: "#4338CA",
  primaryHover: "#3730A3",
  primaryLight: "#6366F1",
  primarySoft: "#EEF2FF",
  primaryBorder: "#C7D2FE",
  onPrimary: "#FFFFFF",

  success: "#059669",
  successSoft: "#ECFDF5",
  successBorder: "#A7F3D0",
  successInk: "#065F46",

  warning: "#D97706",
  warningSoft: "#FFFBEB",
  warningBorder: "#FDE68A",
  warningInk: "#92400E",

  danger: "#C62828",
  dangerSoft: "#FEF2F2",
  dangerBorder: "#FECACA",
  dangerInk: "#991B1B",

  info: "#0284C7",
  infoSoft: "#F0F9FF",
  infoBorder: "#BAE6FD",
  infoInk: "#075985",

  mediaBg: "#0B1020",
  onDark: "#FFFFFF",
  scrim: "rgba(11, 16, 32, 0.52)",
  hairline: "rgba(15, 23, 42, 0.07)",
  ripple: "rgba(67, 56, 202, 0.10)",
  rippleOnPrimary: "rgba(255, 255, 255, 0.22)",
  dangerRipple: "rgba(198, 40, 40, 0.12)",
};

export const DARK_COLORS: ThemeColors = {
  canvas: "#0B1020",
  surface: "#131A2E",
  elevated: "#1B243D",
  surfaceMuted: "#0F1526",
  border: "#232E4A",
  borderStrong: "#314063",
  separator: "#232E4A",

  ink: "#F1F5F9",
  inkSecondary: "#CBD5E1",
  inkMuted: "#94A3B8",
  inkSubtle: "#7C8BA1",
  disabled: "#475569",

  primary: "#818CF8",
  primaryHover: "#6366F1",
  primaryLight: "#A5B4FC",
  primarySoft: "#1E2650",
  primaryBorder: "#3730A3",
  onPrimary: "#0B1020",

  success: "#34D399",
  successSoft: "#0B2E26",
  successBorder: "#065F46",
  successInk: "#A7F3D0",

  warning: "#FBBF24",
  warningSoft: "#2D210B",
  warningBorder: "#92400E",
  warningInk: "#FDE68A",

  danger: "#F87171",
  dangerSoft: "#311519",
  dangerBorder: "#991B1B",
  dangerInk: "#FECACA",

  info: "#38BDF8",
  infoSoft: "#0C2538",
  infoBorder: "#075985",
  infoInk: "#BAE6FD",

  mediaBg: "#050811",
  onDark: "#FFFFFF",
  scrim: "rgba(5, 8, 17, 0.72)",
  hairline: "rgba(255, 255, 255, 0.08)",
  ripple: "rgba(129, 140, 248, 0.16)",
  rippleOnPrimary: "rgba(11, 16, 32, 0.18)",
  dangerRipple: "rgba(248, 113, 113, 0.16)",
};

/** Default light export kept for static imports outside hooks. */
export const COLORS = LIGHT_COLORS;

export function getThemeColors(scheme?: string | null): ThemeColors {
  return scheme === "dark" ? DARK_COLORS : LIGHT_COLORS;
}

/** 4dp / 8dp Material spacing grid. */
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 48,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  sheet: 24,
  full: 9999,
} as const;

export interface ThemeShadows {
  card: string;
  raised: string;
  bar: string;
  header: string;
}

export const LIGHT_SHADOWS: ThemeShadows = {
  card: "0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)",
  raised: "0 6px 18px rgba(15, 23, 42, 0.12)",
  bar: "0 -1px 6px rgba(15, 23, 42, 0.06)",
  header: "0 1px 3px rgba(15, 23, 42, 0.05)",
};

export const DARK_SHADOWS: ThemeShadows = {
  card: "0 1px 2px rgba(0, 0, 0, 0.35)",
  raised: "0 8px 24px rgba(0, 0, 0, 0.55)",
  bar: "0 -1px 6px rgba(0, 0, 0, 0.45)",
  header: "0 1px 3px rgba(0, 0, 0, 0.40)",
};

export const SHADOWS = LIGHT_SHADOWS;

export function getThemeShadows(scheme?: string | null): ThemeShadows {
  return scheme === "dark" ? DARK_SHADOWS : LIGHT_SHADOWS;
}

/** Semantic typography ramp backed by loaded static Poppins weights. */
export const TYPOGRAPHY = {
  display: { fontFamily: "Poppins-Bold", fontSize: 26, lineHeight: 32, letterSpacing: -0.4 },
  screenTitle: { fontFamily: "Poppins-Bold", fontSize: 22, lineHeight: 28, letterSpacing: -0.3 },
  sectionTitle: { fontFamily: "Poppins-SemiBold", fontSize: 15, lineHeight: 21 },
  cardTitle: { fontFamily: "Poppins-SemiBold", fontSize: 14, lineHeight: 19 },
  bodyLarge: { fontFamily: "Poppins-Regular", fontSize: 15, lineHeight: 22 },
  body: { fontFamily: "Poppins-Regular", fontSize: 14, lineHeight: 20 },
  bodySmall: { fontFamily: "Poppins-Regular", fontSize: 12.5, lineHeight: 18 },
  label: { fontFamily: "Poppins-Medium", fontSize: 12, lineHeight: 16 },
  caption: { fontFamily: "Poppins-Regular", fontSize: 11, lineHeight: 15 },
  button: { fontFamily: "Poppins-SemiBold", fontSize: 14, lineHeight: 18 },
  navLabel: { fontFamily: "Poppins-Medium", fontSize: 11, lineHeight: 14 },
  numericLg: { fontFamily: "Poppins-Bold", fontSize: 20, lineHeight: 24 },
  numeric: { fontFamily: "Poppins-SemiBold", fontSize: 14, lineHeight: 18 },
} as const;

export const BREAKPOINTS = {
  compact: 360,
  tablet: 600,
  desktop: 900,
  maxContent: 1120,
  maxForm: 720,
  maxMedia: 880,
} as const;

export const APP_BRAND = {
  shortName: "A.F.E",
  fullName: "Academy of Financial Engineering",
  tagline: "Practical Financial Education & Workshops",
} as const;

export const ASSETS = {
  logo: require("../../assets/images/logo2x.png"),
  splash: require("../../assets/images/splash-icon.png"),
} as const;
