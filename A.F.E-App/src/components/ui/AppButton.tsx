import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { RADIUS, SPACING } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";

type ButtonVariant = "primary" | "secondary" | "outline" | "danger" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface AppButtonProps extends Omit<PressableProps, "children" | "style"> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  fullWidth?: boolean;
  haptic?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

const SIZE_STYLES: Record<ButtonSize, { container: ViewStyle; fontSize: number }> = {
  sm: {
    container: { height: 38, paddingHorizontal: 14, borderRadius: RADIUS.sm + 2 },
    fontSize: 12,
  },
  md: {
    container: { height: 48, paddingHorizontal: SPACING.xl, borderRadius: RADIUS.md },
    fontSize: 14,
  },
  lg: {
    container: { height: 52, paddingHorizontal: SPACING["2xl"], borderRadius: RADIUS.lg },
    fontSize: 15,
  },
};

export function AppButton({
  label,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  leftIcon,
  fullWidth = false,
  haptic = true,
  className = "",
  style,
  onPress,
  ...rest
}: AppButtonProps) {
  const { colors, isDark } = useTheme();
  const [pressed, setPressed] = useState(false);
  const sizeCfg = SIZE_STYLES[size];
  const isDisabled = disabled || loading;

  const variantMap: Record<
    ButtonVariant,
    { container: ViewStyle; textColor: string; ripple: string }
  > = {
    primary: {
      container: { backgroundColor: colors.primary },
      textColor: colors.onPrimary,
      ripple: colors.rippleOnPrimary,
    },
    secondary: {
      container: {
        backgroundColor: colors.primarySoft,
        borderWidth: 1,
        borderColor: colors.primaryBorder,
      },
      textColor: colors.primary,
      ripple: colors.ripple,
    },
    outline: {
      container: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.borderStrong,
      },
      textColor: colors.ink,
      ripple: colors.ripple,
    },
    danger: {
      container: { backgroundColor: colors.danger },
      textColor: isDark ? colors.canvas : colors.onDark,
      ripple: colors.rippleOnPrimary,
    },
    ghost: {
      container: { backgroundColor: "transparent" },
      textColor: colors.primary,
      ripple: colors.ripple,
    },
  };

  const variantCfg = variantMap[variant];

  const handlePress: PressableProps["onPress"] = (event) => {
    if (isDisabled) return;
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress?.(event);
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={handlePress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      android_ripple={{ color: variantCfg.ripple, borderless: false }}
      className={className}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: SPACING.sm,
          overflow: "hidden",
          width: fullWidth ? "100%" : undefined,
          opacity: isDisabled ? 0.5 : pressed ? 0.88 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.98 : 1 }],
        },
        variantCfg.container,
        sizeCfg.container,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variantCfg.textColor} />
      ) : (
        leftIcon
      )}
      <Text
        style={{
          fontFamily: "Poppins-SemiBold",
          fontSize: sizeCfg.fontSize,
          color: variantCfg.textColor,
          includeFontPadding: false,
        }}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}
