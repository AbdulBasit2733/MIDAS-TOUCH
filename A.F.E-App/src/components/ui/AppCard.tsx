import React from "react";
import { View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { RADIUS, SPACING } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";

export type CardVariant = "elevated" | "outlined" | "tinted";

interface AppCardProps extends ViewProps {
  variant?: CardVariant;
  padded?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

/** Light/Dark semantic surface card with continuous corners and subtle CSS boxShadow. */
export function AppCard({
  variant = "elevated",
  padded = true,
  className = "",
  style,
  children,
  ...rest
}: AppCardProps) {
  const { colors, card } = useTheme();

  const variantStyle: ViewStyle =
    variant === "outlined"
      ? {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
        }
      : variant === "tinted"
        ? {
            backgroundColor: colors.primarySoft,
            borderWidth: 1,
            borderColor: colors.primaryBorder,
          }
        : card;

  return (
    <View
      className={className}
      style={[
        {
          borderRadius: RADIUS.lg,
          borderCurve: "continuous",
          ...(padded ? { padding: SPACING.lg } : null),
        },
        variantStyle,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}
