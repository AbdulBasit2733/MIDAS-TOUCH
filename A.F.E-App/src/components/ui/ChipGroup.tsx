import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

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
  error?: string;
}

export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  scrollable = false,
  equalWidth = false,
  error,
}: ChipGroupProps<T>) {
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
          className={`min-h-[40px] items-center justify-center rounded-xl border px-3.5 py-2 ${
            equalWidth ? "flex-1" : ""
          } ${
            selected
              ? "bg-primary border-primary"
              : "bg-surface border-border"
          }`}
        >
          <Text
            className={`font-poppins-medium text-xs ${
              selected ? "text-white" : "text-ink-secondary"
            }`}
            numberOfLines={1}
          >
            {option.label}
          </Text>
        </Pressable>
      );
    });

  return (
    <View className="gap-1.5">
      {label ? (
        <Text className="text-xs font-poppins-medium text-ink-secondary tracking-wide">
          {label}
        </Text>
      ) : null}

      {scrollable ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          {renderChips()}
        </ScrollView>
      ) : (
        <View className="flex-row flex-wrap gap-2">{renderChips()}</View>
      )}

      {error ? (
        <Text className="text-xs font-poppins-regular text-danger">{error}</Text>
      ) : null}
    </View>
  );
}
