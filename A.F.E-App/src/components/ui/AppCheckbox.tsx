import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { useTheme } from "@/src/hooks/use-theme";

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
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onChange(!checked);
      }}
      style={{
        minHeight: 44,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 4,
      }}
    >
      <View
        style={{
          height: 20,
          width: 20,
          borderRadius: 6,
          borderCurve: "continuous",
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 1.5,
          backgroundColor: checked ? colors.primary : colors.surface,
          borderColor: checked ? colors.primary : colors.borderStrong,
        }}
      >
        {checked ? <Ionicons name="checkmark" size={14} color={colors.onPrimary} /> : null}
      </View>
      {typeof label === "string" ? (
        <Text
          style={{
            flex: 1,
            fontFamily: "Poppins-Regular",
            fontSize: 13.5,
            lineHeight: 20,
            color: colors.inkSecondary,
          }}
        >
          {label}
        </Text>
      ) : (
        <View style={{ flex: 1 }}>{label}</View>
      )}
    </Pressable>
  );
}
