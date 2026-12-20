import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { RADIUS, SPACING } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";

export interface ChipOption<T extends string> {
  label: string;
  value: T;
}

interface ChipGroupProps<T extends string> {
  label?: string;
  options: readonly ChipOption<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
  scrollable?: boolean;
  equalWidth?: boolean;
  compact?: boolean;
  error?: string;
}

export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  scrollable = false,
  equalWidth = false,
  compact = false,
  error,
}: ChipGroupProps<T>) {
  const { colors } = useTheme();

  const renderChips = () =>
    options.map((option) => {
      const selected = value === option.value;
      return (
        <Pressable
          key={option.value}
          accessibilityRole="radio"
          accessibilityState={{ selected }}
          accessibilityLabel={option.label}
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            onChange(option.value);
          }}
          android_ripple={{
            color: selected ? colors.rippleOnPrimary : colors.ripple,
            borderless: false,
          }}
          style={{
            flex: equalWidth ? 1 : undefined,
            minHeight: compact ? 36 : 42,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: compact ? RADIUS.full : RADIUS.md,
            borderWidth: 1,
            paddingHorizontal: 14,
            paddingVertical: compact ? 6 : 8,
            backgroundColor: selected ? colors.primary : colors.surface,
            borderColor: selected ? colors.primary : colors.border,
          }}
        >
          <Text
            style={{
              fontFamily: selected ? "Poppins-SemiBold" : "Poppins-Medium",
              fontSize: 12,
              lineHeight: 16,
              color: selected ? colors.onPrimary : colors.inkSecondary,
              includeFontPadding: false,
            }}
            numberOfLines={1}
          >
            {option.label}
          </Text>
        </Pressable>
      );
    });

  return (
    <View style={{ gap: 6 }}>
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

      {scrollable ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: SPACING.sm }}
        >
          {renderChips()}
        </ScrollView>
      ) : (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: SPACING.sm }}>
          {renderChips()}
        </View>
      )}

      {error ? (
        <Text
          style={{
            fontFamily: "Poppins-Regular",
            fontSize: 12,
            color: colors.danger,
          }}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}
