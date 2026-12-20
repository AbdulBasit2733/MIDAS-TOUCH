import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";
import { RADIUS } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";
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
  const { colors } = useTheme();
  const isDanger = tone === "danger";

  return (
    <View
      style={{
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 32,
        paddingVertical: 56,
      }}
    >
      <View
        style={{
          marginBottom: 16,
          height: 56,
          width: 56,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: RADIUS.lg,
          borderCurve: "continuous",
          borderWidth: 1,
          backgroundColor: isDanger ? colors.dangerSoft : colors.primarySoft,
          borderColor: isDanger ? colors.dangerBorder : colors.primaryBorder,
        }}
      >
        <Ionicons
          name={icon}
          size={26}
          color={isDanger ? colors.danger : colors.primary}
        />
      </View>
      <Text
        style={{
          textAlign: "center",
          fontFamily: "Poppins-SemiBold",
          fontSize: 16,
          color: colors.ink,
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          marginTop: 6,
          textAlign: "center",
          fontFamily: "Poppins-Regular",
          fontSize: 13.5,
          lineHeight: 20,
          color: colors.inkMuted,
          maxWidth: 320,
        }}
      >
        {description}
      </Text>
      {actionLabel && onAction ? (
        <View style={{ marginTop: 20 }}>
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
