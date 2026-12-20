import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { COLORS } from "@/src/config/theme";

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
  return (
    <View className="flex-row items-center justify-between gap-3 px-5 pt-3 pb-3">
      <View className="flex-1 flex-row items-center gap-2.5">
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={onBack}
            className="h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface"
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.ink} />
          </Pressable>
        ) : null}
        <View className="flex-1">
          <Text
            className="font-poppins-bold text-xl text-ink tracking-tight"
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text className="font-poppins-regular text-xs text-ink-muted" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {rightSlot}
    </View>
  );
}
