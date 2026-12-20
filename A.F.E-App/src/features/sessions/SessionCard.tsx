import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { memo } from "react";
import { Pressable, Text, View } from "react-native";
import { Badge } from "@/src/components/ui/Badge";
import { COLORS } from "@/src/config/theme";
import type { Session } from "@/src/types/session";
import { formatCurrency, formatDateTime } from "@/src/utils/format";

interface SessionCardProps {
  session: Session;
  isRegistered?: boolean;
  onPress: (session: Session) => void;
}

export const SessionCard = memo(function SessionCard({
  session,
  isRegistered = false,
  onPress,
}: SessionCardProps) {
  const isDdfpl = session.sessionType === "DDFPL";
  const nextSlot = session.dateTimes?.[0];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${session.title}`}
      onPress={() => onPress(session)}
      style={({ pressed }) => ({
        opacity: pressed ? 0.94 : 1,
        transform: [{ scale: pressed ? 0.99 : 1 }],
      })}
      className="mb-4 overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <View className="relative h-44 w-full bg-surface-muted">
        <Image
          source={{ uri: session.thumbnail }}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
          transition={200}
        />
        <View className="absolute left-3 top-3 flex-row gap-2">
          <Badge
            label={isDdfpl ? "DDFPL" : "Standard"}
            tone={isDdfpl ? "warning" : "indigo"}
          />
          <Badge
            label={session.mode}
            tone={session.mode === "Online" ? "info" : "neutral"}
          />
        </View>
        {isRegistered ? (
          <View className="absolute right-3 top-3">
            <Badge
              label="Registered"
              tone="success"
              dot
            />
          </View>
        ) : null}
      </View>

      <View className="p-4">
        <Text
          className="font-poppins-bold text-base text-ink leading-snug"
          numberOfLines={2}
        >
          {session.title}
        </Text>
        <Text
          className="mt-1 font-poppins-regular text-xs text-ink-muted leading-5"
          numberOfLines={2}
        >
          {session.description}
        </Text>

        {nextSlot ? (
          <View className="mt-3 flex-row items-center gap-1.5">
            <Ionicons name="calendar-outline" size={14} color={COLORS.primary} />
            <Text
              className="font-poppins-medium text-xs text-ink-secondary"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {formatDateTime(nextSlot)}
              {session.dateTimes.length > 1
                ? ` (+${session.dateTimes.length - 1} more)`
                : ""}
            </Text>
          </View>
        ) : null}

        <View className="mt-3.5 flex-row items-center justify-between border-t border-border pt-3">
          <View>
            <Text className="font-poppins-regular text-[11px] text-ink-muted">
              Registration Fee
            </Text>
            <Text
              className="font-poppins-bold text-lg text-ink"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {formatCurrency(session.price)}
            </Text>
          </View>
          <View
            className={`flex-row items-center gap-1.5 rounded-xl px-4 py-2.5 ${
              isRegistered
                ? "bg-primary-soft border border-indigo-border"
                : "bg-primary"
            }`}
          >
            <Text
              className={`font-poppins-bold text-xs ${
                isRegistered ? "text-primary" : "text-white"
              }`}
            >
              {isRegistered ? "Reschedule" : "Enroll Now"}
            </Text>
            <Ionicons
              name="arrow-forward"
              size={14}
              color={isRegistered ? COLORS.primary : "#FFFFFF"}
            />
          </View>
        </View>
      </View>
    </Pressable>
  );
});
