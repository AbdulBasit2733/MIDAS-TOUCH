import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { COLORS } from "@/src/config/theme";

interface AppInputProps extends TextInputProps {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  isPassword?: boolean;
  rightSlot?: React.ReactNode;
  containerClassName?: string;
}

export function AppInput({
  label,
  helperText,
  error,
  leftIcon,
  isPassword = false,
  rightSlot,
  containerClassName = "",
  editable = true,
  onFocus,
  onBlur,
  ...rest
}: AppInputProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(isPassword);

  const borderClass = error
    ? "border-danger bg-danger-soft/30"
    : focused
      ? "border-primary bg-surface"
      : editable
        ? "border-border bg-surface"
        : "border-border bg-surface-muted";

  return (
    <View className={`gap-1.5 ${containerClassName}`}>
      {label ? (
        <Text className="text-xs font-poppins-medium text-ink-secondary tracking-wide">
          {label}
        </Text>
      ) : null}

      <View
        className={`flex-row items-center rounded-xl border px-3.5 ${
          rest.multiline ? "py-3 items-start min-h-[88px]" : "min-h-[48px]"
        } ${borderClass}`}
      >
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={18}
            color={error ? COLORS.danger : focused ? COLORS.primary : COLORS.inkMuted}
            style={{ marginRight: 10, marginTop: rest.multiline ? 2 : 0 }}
          />
        ) : null}

        <TextInput
          editable={editable}
          secureTextEntry={hidden}
          placeholderTextColor={COLORS.inkSubtle}
          selectionColor={COLORS.primary}
          cursorColor={COLORS.primary}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          className={`flex-1 font-poppins-regular text-sm text-ink ${
            editable ? "" : "text-ink-muted"
          }`}
          {...rest}
        />

        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
            onPress={() => setHidden((prev) => !prev)}
            hitSlop={10}
            className="pl-2"
          >
            <Ionicons
              name={hidden ? "eye-outline" : "eye-off-outline"}
              size={19}
              color={COLORS.inkMuted}
            />
          </Pressable>
        ) : (
          rightSlot
        )}
      </View>

      {error ? (
        <Text className="text-xs font-poppins-regular text-danger">{error}</Text>
      ) : helperText ? (
        <Text className="text-xs font-poppins-regular text-ink-muted">{helperText}</Text>
      ) : null}
    </View>
  );
}
