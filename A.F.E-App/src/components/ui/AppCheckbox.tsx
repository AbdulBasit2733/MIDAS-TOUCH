import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, Text, View } from "react-native";

interface AppCheckboxProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: React.ReactNode;
  accessibilityLabel: string;
}

export function AppCheckbox({
  checked,
  onChange,
  label,
  accessibilityLabel,
}: AppCheckboxProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onChange(!checked);
      }}
      className="flex-row items-center gap-3 py-1"
    >
      <View
        className={`h-5 w-5 items-center justify-center rounded-md border ${
          checked
            ? "bg-primary border-primary"
            : "bg-surface border-border-strong"
        }`}
      >
        {checked ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
      </View>
      {typeof label === "string" ? (
        <Text className="flex-1 font-poppins-regular text-sm text-ink-secondary leading-5">
          {label}
        </Text>
      ) : (
        <View className="flex-1">{label}</View>
      )}
    </Pressable>
  );
}
