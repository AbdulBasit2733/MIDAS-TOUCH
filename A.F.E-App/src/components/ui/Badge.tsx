import React from "react";
import { Text, View } from "react-native";

export type BadgeTone = "indigo" | "neutral" | "success" | "warning" | "danger" | "info";

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  dot?: boolean;
  icon?: React.ReactNode;
}

const TONE_MAP: Record<BadgeTone, { wrap: string; text: string; dot: string }> = {
  indigo: {
    wrap: "bg-primary-soft border-indigo-border",
    text: "text-primary",
    dot: "bg-primary",
  },
  neutral: {
    wrap: "bg-surface-muted border-border",
    text: "text-ink-secondary",
    dot: "bg-ink-muted",
  },
  success: {
    wrap: "bg-success-soft border-success-border",
    text: "text-success-ink",
    dot: "bg-success",
  },
  warning: {
    wrap: "bg-warning-soft border-warning-border",
    text: "text-warning-ink",
    dot: "bg-warning",
  },
  danger: {
    wrap: "bg-danger-soft border-danger-border",
    text: "text-danger-ink",
    dot: "bg-danger",
  },
  info: {
    wrap: "bg-info-soft border-info-border",
    text: "text-info-ink",
    dot: "bg-info",
  },
};

export function Badge({ label, tone = "neutral", dot = false, icon }: BadgeProps) {
  const styles = TONE_MAP[tone];
  return (
    <View
      className={`flex-row items-center gap-1.5 self-start rounded-full border px-2.5 py-1 ${styles.wrap}`}
    >
      {dot ? <View className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} /> : null}
      {icon}
      <Text className={`font-poppins-medium text-[11px] leading-tight ${styles.text}`}>
        {label}
      </Text>
    </View>
  );
}
