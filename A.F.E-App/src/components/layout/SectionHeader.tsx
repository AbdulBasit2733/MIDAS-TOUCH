import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { RADIUS, SPACING } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";
import { tap } from "@/src/utils/haptics";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}

export function SectionHeader({
  title,
  subtitle,
  onBack,
  rightSlot,
}: SectionHeaderProps) {
  const { colors } = useTheme();

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: SPACING.md,
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md,
        backgroundColor: colors.canvas,
      }}
    >
      <View style={{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: SPACING.md }}>
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => {
              tap();
              onBack();
            }}
            android_ripple={{ color: colors.ripple, borderless: false }}
            style={{
              height: 40,
              width: 40,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: RADIUS.md,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.surface,
            }}
          >
            <Ionicons name="arrow-back" size={20} color={colors.ink} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            style={{
              fontFamily: "Poppins-Bold",
              fontSize: 19,
              lineHeight: 24,
              color: colors.ink,
              includeFontPadding: false,
            }}
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={{
                marginTop: 2,
                fontFamily: "Poppins-Regular",
                fontSize: 12,
                color: colors.inkMuted,
                includeFontPadding: false,
              }}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {rightSlot}
    </View>
  );
}
