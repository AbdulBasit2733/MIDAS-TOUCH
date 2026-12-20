import React from "react";
import { Text, View } from "react-native";
import { RADIUS } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";

export type BadgeTone = "indigo" | "neutral" | "success" | "warning" | "danger" | "info";
export type BadgeSize = "sm" | "md";

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  size?: BadgeSize;
  icon?: React.ReactNode;
}

export function Badge({
  label,
  tone = "neutral",
  size = "md",
  icon,
}: BadgeProps) {
  const { colors } = useTheme();
  const isSmall = size === "sm";

  const toneMap: Record<BadgeTone, { bg: string; border: string; text: string }> = {
    indigo: { bg: colors.primarySoft, border: colors.primaryBorder, text: colors.primary },
    neutral: { bg: colors.surfaceMuted, border: colors.border, text: colors.inkSecondary },
    success: { bg: colors.successSoft, border: colors.successBorder, text: colors.successInk },
    warning: { bg: colors.warningSoft, border: colors.warningBorder, text: colors.warningInk },
    danger: { bg: colors.dangerSoft, border: colors.dangerBorder, text: colors.dangerInk },
    info: { bg: colors.infoSoft, border: colors.infoBorder, text: colors.infoInk },
  };

  const palette = toneMap[tone];

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: isSmall ? 4 : 6,
        paddingHorizontal: isSmall ? 7 : 10,
        paddingVertical: isSmall ? 2.5 : 4,
        borderRadius: RADIUS.full,
        borderWidth: 1,
        backgroundColor: palette.bg,
        borderColor: palette.border,
      }}
    >
      {icon}
      <Text
        style={{
          fontFamily: "Poppins-Medium",
          fontSize: isSmall ? 10.5 : 11.5,
          color: palette.text,
          includeFontPadding: false,
        }}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}
