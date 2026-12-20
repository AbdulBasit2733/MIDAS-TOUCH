import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";
import { COLORS } from "@/src/config/theme";
import { AppButton } from "./AppButton";

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: "default" | "danger";
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  tone = "default",
}: EmptyStateProps) {
  const isDanger = tone === "danger";
  return (
    <View className="items-center justify-center px-8 py-14">
      <View
        className={`mb-4 h-14 w-14 items-center justify-center rounded-2xl border ${
          isDanger
            ? "bg-danger-soft border-danger-border"
            : "bg-primary-soft border-indigo-border"
        }`}
      >
        <Ionicons
          name={icon}
          size={26}
          color={isDanger ? COLORS.danger : COLORS.primary}
        />
      </View>
      <Text className="text-center font-poppins-bold text-base text-ink">
        {title}
      </Text>
      <Text className="mt-1.5 text-center font-poppins-regular text-sm text-ink-muted leading-5">
        {description}
      </Text>
      {actionLabel && onAction ? (
        <View className="mt-5">
          <AppButton
            label={actionLabel}
            onPress={onAction}
            variant={isDanger ? "outline" : "secondary"}
            size="sm"
          />
        </View>
      ) : null}
    </View>
  );
}
