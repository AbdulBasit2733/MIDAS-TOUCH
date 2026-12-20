import * as Haptics from "expo-haptics";
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  type PressableProps,
} from "react-native";
import { COLORS } from "@/src/config/theme";

type ButtonVariant = "primary" | "secondary" | "outline" | "danger" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface AppButtonProps extends Omit<PressableProps, "children"> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  fullWidth?: boolean;
  haptic?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, { container: string; text: string; spinner: string }> = {
  primary: {
    container: "bg-primary active:bg-primary-hover",
    text: "text-white",
    spinner: "#FFFFFF",
  },
  secondary: {
    container: "bg-primary-soft border border-indigo-border",
    text: "text-primary",
    spinner: COLORS.primary,
  },
  outline: {
    container: "bg-surface border border-border-strong",
    text: "text-ink",
    spinner: COLORS.ink,
  },
  danger: {
    container: "bg-danger active:opacity-90",
    text: "text-white",
    spinner: "#FFFFFF",
  },
  ghost: {
    container: "bg-transparent",
    text: "text-primary",
    spinner: COLORS.primary,
  },
};

const SIZE_CLASSES: Record<ButtonSize, { container: string; text: string }> = {
  sm: { container: "px-3.5 py-2.5 min-h-[38px] rounded-xl", text: "text-xs" },
  md: { container: "px-5 py-3.5 min-h-[48px] rounded-xl", text: "text-sm" },
  lg: { container: "px-6 py-4 min-h-[52px] rounded-2xl", text: "text-base" },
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
  onPress,
  ...rest
}: AppButtonProps) {
  const styles = VARIANT_CLASSES[variant];
  const sizing = SIZE_CLASSES[size];
  const isDisabled = disabled || loading;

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
      style={({ pressed }) => ({
        opacity: isDisabled ? 0.55 : pressed ? 0.88 : 1,
        transform: [{ scale: pressed && !isDisabled ? 0.985 : 1 }],
      })}
      className={`flex-row items-center justify-center gap-2 ${styles.container} ${sizing.container} ${
        fullWidth ? "w-full" : ""
      } ${className}`}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator size="small" color={styles.spinner} />
      ) : (
        leftIcon
      )}
      <Text
        className={`font-poppins-bold tracking-tight ${styles.text} ${sizing.text}`}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}
