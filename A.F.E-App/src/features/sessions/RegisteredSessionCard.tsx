import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { memo } from "react";
import { Pressable, Text, View } from "react-native";
import { Badge, type BadgeTone } from "@/src/components/ui/Badge";
import { COLORS } from "@/src/config/theme";
import type { PaymentStatus, RegisteredSession } from "@/src/types/session";
import {
  extractPopulatedSession,
  extractSessionId,
  formatCurrency,
  formatDateTime,
} from "@/src/utils/format";

function getPaymentTone(status: PaymentStatus): BadgeTone {
  switch (status) {
    case "Paid":
      return "success";
    case "Failed":
      return "danger";
    default:
      return "warning";
  }
}

interface RegisteredSessionCardProps {
  registration: RegisteredSession;
  onReschedule: (sessionId: string) => void;
}

export const RegisteredSessionCard = memo(function RegisteredSessionCard({
  registration,
  onReschedule,
}: RegisteredSessionCardProps) {
  const session = extractPopulatedSession(registration);
  const sessionId = extractSessionId(registration);
  const title = session?.title ?? "Financial Workshop";
  const thumbnail = session?.thumbnail;
  const price = registration.discountedPrice ?? registration.originalPrice ?? session?.price ?? 0;

  return (
    <View className="mb-3.5 overflow-hidden rounded-2xl border border-border bg-surface p-4">
      <View className="flex-row gap-3.5">
        {thumbnail ? (
          <Image
            source={{ uri: thumbnail }}
            style={{ width: 76, height: 76, borderRadius: 12 }}
            contentFit="cover"
            transition={180}
          />
        ) : (
          <View className="h-[76px] w-[76px] items-center justify-center rounded-xl bg-primary-soft">
            <Ionicons name="calendar" size={26} color={COLORS.primary} />
          </View>
        )}

        <View className="flex-1 justify-between">
          <View className="flex-row flex-wrap items-center gap-1.5">
            <Badge
              label={registration.paymentStatus}
              tone={getPaymentTone(registration.paymentStatus)}
              dot
            />
            {session?.mode ? (
              <Badge
                label={session.mode}
                tone={session.mode === "Online" ? "info" : "neutral"}
              />
            ) : null}
          </View>

          <Text
            className="mt-1.5 font-poppins-bold text-sm text-ink leading-5"
            numberOfLines={2}
          >
            {title}
          </Text>
        </View>
      </View>

      <View className="mt-3.5 flex-row items-center justify-between border-t border-border pt-3">
        <View className="flex-1 pr-3">
          <View className="flex-row items-center gap-1.5">
            <Ionicons name="time-outline" size={14} color={COLORS.primary} />
            <Text
              className="font-poppins-medium text-xs text-ink-secondary"
              style={{ fontVariant: ["tabular-nums"] }}
              numberOfLines={1}
            >
              {formatDateTime(registration.selectedDate)}
            </Text>
          </View>
          <Text
            className="mt-0.5 font-poppins-bold text-xs text-ink"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            Fee: {formatCurrency(price)}
          </Text>
        </View>

        {sessionId ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Reschedule ${title}`}
            onPress={() => onReschedule(sessionId)}
            className="flex-row items-center gap-1 rounded-xl border border-indigo-border bg-primary-soft px-3.5 py-2"
          >
            <Ionicons name="calendar-outline" size={14} color={COLORS.primary} />
            <Text className="font-poppins-bold text-xs text-primary">
              Reschedule
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
});
