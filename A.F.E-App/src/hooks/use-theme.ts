import { Platform, useColorScheme, type ViewStyle } from "react-native";
import {
  getThemeColors,
  getThemeShadows,
  LIGHT_COLORS,
  type ThemeColors,
  type ThemeShadows,
} from "@/src/config/theme";

export interface AppTheme {
  scheme: "light" | "dark";
  isDark: boolean;
  colors: ThemeColors;
  shadows: ThemeShadows;
  /** Platform-safe card surface: crisp border + native elevation on Android, shadow on iOS/Web. */
  card: ViewStyle;
  /** Platform-safe modal / sheet / floating control surface. */
  raised: ViewStyle;
}

/** Reactive Light/Dark theme hook compatible with React Compiler, Android, iOS & Web. */
export function useTheme(): AppTheme {
  const raw = useColorScheme();
  const scheme: "light" | "dark" = raw === "dark" ? "dark" : "light";
  const colors = getThemeColors(scheme);
  const shadows = getThemeShadows(scheme);
  const isDark = scheme === "dark";

  const card: ViewStyle = Platform.select<ViewStyle>({
    web: isDark
      ? {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
        }
      : {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.hairline,
          boxShadow: shadows.card,
        },
    ios: {
      backgroundColor: colors.surface,
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
      shadowColor: LIGHT_COLORS.ink,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: isDark ? 0 : 0.07,
      shadowRadius: 4,
    },
    default: {
      // Android: crisp 1px border + native elevation guarantees consistent rendering across API levels.
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      elevation: isDark ? 0 : 1,
    },
  });

  const raised: ViewStyle = Platform.select<ViewStyle>({
    web: {
      boxShadow: shadows.raised,
    },
    ios: {
      shadowColor: LIGHT_COLORS.ink,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: isDark ? 0.45 : 0.14,
      shadowRadius: 16,
    },
    default: {
      elevation: 6,
    },
  });

  return { scheme, isDark, colors, shadows, card, raised };
}
