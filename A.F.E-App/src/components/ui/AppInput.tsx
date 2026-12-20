import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { COLORS, RADIUS, type ThemeColors } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";

interface AppInputProps extends TextInputProps {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  isPassword?: boolean;
  rightSlot?: React.ReactNode;
  containerClassName?: string;
}

export const INPUT_HEIGHT = 48;

export const sharedInputBoxStyle = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: RADIUS.md,
    borderCurve: "continuous",
    borderWidth: 1,
    paddingHorizontal: 14,
    minWidth: 0,
    width: "100%",
  },
  singleLine: {
    height: INPUT_HEIGHT,
  },
  multiline: {
    minHeight: 92,
    paddingVertical: 12,
    alignItems: "flex-start",
  },
  text: {
    flex: 1,
    minWidth: 0,
    fontFamily: "Poppins-Regular",
    fontSize: 14,
    paddingVertical: 0,
    marginVertical: 0,
    includeFontPadding: false,
  },
});

export function getInputSurfaceStyle({
  focused = false,
  hasError = false,
  editable = true,
  palette = COLORS,
}: {
  focused?: boolean;
  hasError?: boolean;
  editable?: boolean;
  palette?: ThemeColors;
}): ViewStyle {
  if (hasError) {
    return {
      borderColor: palette.danger,
      backgroundColor: palette.dangerSoft,
    };
  }
  if (!editable) {
    return {
      borderColor: palette.border,
      backgroundColor: palette.surfaceMuted,
    };
  }
  if (focused) {
    return {
      borderColor: palette.primary,
      backgroundColor: palette.surface,
      ...(Platform.OS === "web"
        ? ({ boxShadow: `0 0 0 3px ${palette.primarySoft}` } as ViewStyle)
        : null),
    };
  }
  return {
    borderColor: palette.border,
    backgroundColor: palette.surface,
  };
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
  multiline = false,
  style,
  onFocus,
  onBlur,
  ...rest
}: AppInputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(isPassword);

  const webInputReset =
    Platform.OS === "web"
      ? ({ outlineStyle: "none", outlineWidth: 0 } as unknown as TextStyle)
      : undefined;

  return (
    <View className={`min-w-0 gap-1.5 ${containerClassName}`}>
      {label ? (
        <Text
          style={{
            fontFamily: "Poppins-Medium",
            fontSize: 12,
            color: colors.inkSecondary,
            includeFontPadding: false,
          }}
        >
          {label}
        </Text>
      ) : null}

      <View
        style={[
          sharedInputBoxStyle.base,
          multiline ? sharedInputBoxStyle.multiline : sharedInputBoxStyle.singleLine,
          getInputSurfaceStyle({
            focused,
            hasError: Boolean(error),
            editable,
            palette: colors,
          }),
        ]}
      >
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={18}
            color={error ? colors.danger : focused ? colors.primary : colors.inkMuted}
            style={{ marginRight: 10, marginTop: multiline ? 2 : 0 }}
          />
        ) : null}

        <TextInput
          editable={editable}
          multiline={multiline}
          secureTextEntry={hidden}
          placeholderTextColor={colors.inkSubtle}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          textAlignVertical={multiline ? "top" : "center"}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            sharedInputBoxStyle.text,
            {
              color: editable ? colors.ink : colors.inkMuted,
              height: multiline ? undefined : "100%",
              minHeight: multiline ? 68 : undefined,
            },
            webInputReset,
            style,
          ]}
          {...rest}
        />

        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
            onPress={() => setHidden((prev) => !prev)}
            hitSlop={8}
            style={{
              height: 36,
              width: 36,
              marginRight: -6,
              borderRadius: RADIUS.sm,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name={hidden ? "eye-outline" : "eye-off-outline"}
              size={19}
              color={focused ? colors.primary : colors.inkMuted}
            />
          </Pressable>
        ) : rightSlot ? (
          <View style={{ marginLeft: 8 }}>{rightSlot}</View>
        ) : null}
      </View>

      {error ? (
        <Text
          style={{
            marginTop: 2,
            fontFamily: "Poppins-Regular",
            fontSize: 12,
            lineHeight: 16,
            color: colors.danger,
          }}
        >
          {error}
        </Text>
      ) : helperText ? (
        <Text
          style={{
            marginTop: 2,
            fontFamily: "Poppins-Regular",
            fontSize: 11.5,
            lineHeight: 16,
            color: colors.inkMuted,
          }}
        >
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}
