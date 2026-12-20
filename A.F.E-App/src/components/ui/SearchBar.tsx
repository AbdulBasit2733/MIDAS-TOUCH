import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { RADIUS } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  accessibilityLabel?: string;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = "Search...",
  accessibilityLabel = "Search",
}: SearchBarProps) {
  const { colors, card } = useTheme();
  const [focused, setFocused] = useState(false);

  const webInputReset =
    Platform.OS === "web"
      ? ({ outlineStyle: "none", outlineWidth: 0 } as unknown as TextStyle)
      : undefined;

  return (
    <View
      style={[
        styles.container,
        card,
        {
          backgroundColor: colors.surface,
          borderColor: focused ? colors.primary : colors.border,
          ...(focused && Platform.OS === "web"
            ? ({ boxShadow: `0 0 0 3px ${colors.primarySoft}` } as ViewStyle)
            : null),
        },
      ]}
    >
      <Ionicons
        name="search-outline"
        size={18}
        color={focused ? colors.primary : colors.inkSubtle}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.inkSubtle}
        selectionColor={colors.primary}
        cursorColor={colors.primary}
        returnKeyType="search"
        accessibilityLabel={accessibilityLabel}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, { color: colors.ink }, webInputReset]}
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText("")}
          hitSlop={10}
          style={{
            height: 32,
            width: 32,
            marginRight: -6,
            borderRadius: RADIUS.full,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="close-circle" size={18} color={colors.inkSubtle} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: RADIUS.md,
    borderCurve: "continuous",
    borderWidth: 1,
    height: 46,
    paddingHorizontal: 14,
    gap: 10,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    fontFamily: "Poppins-Regular",
    fontSize: 14,
    paddingVertical: 0,
    includeFontPadding: false,
  },
});
