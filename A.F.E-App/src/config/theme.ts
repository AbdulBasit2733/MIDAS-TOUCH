/**
 * Unified 60-30-10 Indigo design tokens aligned with afe-admin.
 * - 60% Neutral canvas & surfaces (Slate 50 / White)
 * - 30% Slate typography & subtle Indigo soft containers
 * - 10% Indigo 700 primary accent (#4338CA)
 */
export const COLORS = {
  canvas: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceMuted: "#F1F5F9",
  border: "#E2E8F0",
  borderStrong: "#CBD5E1",

  ink: "#0F172A",
  inkSecondary: "#334155",
  inkMuted: "#64748B",
  inkSubtle: "#94A3B8",

  primary: "#4338CA",
  primaryHover: "#3730A3",
  primaryLight: "#6366F1",
  primarySoft: "#EEF2FF",
  primaryBorder: "#C7D2FE",

  success: "#059669",
  successSoft: "#ECFDF5",
  successBorder: "#A7F3D0",
  successInk: "#065F46",

  warning: "#D97706",
  warningSoft: "#FFFBEB",
  warningBorder: "#FDE68A",
  warningInk: "#92400E",

  danger: "#DC2626",
  dangerSoft: "#FEF2F2",
  dangerBorder: "#FECACA",
  dangerInk: "#991B1B",

  info: "#0284C7",
  infoSoft: "#F0F9FF",
  infoBorder: "#BAE6FD",
  infoInk: "#075985",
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
