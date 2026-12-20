import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { memo } from "react";
import { Pressable, Text, View } from "react-native";
import { Badge, type BadgeTone } from "@/src/components/ui/Badge";
import { RADIUS, SPACING } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";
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
  const { colors, card } = useTheme();
  const session = extractPopulatedSession(registration);
  const sessionId = extractSessionId(registration);
  const title = session?.title ?? "Financial Workshop";
  const thumbnail = session?.thumbnail;
  const price =
    registration.discountedPrice ?? registration.originalPrice ?? session?.price ?? 0;

  return (
    <View
      style={{
        marginBottom: SPACING.md,
        borderRadius: RADIUS.lg,
        borderCurve: "continuous",
        ...card,
        padding: SPACING.lg,
      }}
    >
      <View style={{ flexDirection: "row", gap: SPACING.md }}>
        {thumbnail ? (
          <Image
            source={{ uri: thumbnail }}
            style={{
              width: 82,
              height: 82,
              borderRadius: RADIUS.md,
              backgroundColor: colors.border,
            }}
            contentFit="cover"
            transition={180}
          />
        ) : (
          <View
            style={{
              height: 82,
              width: 82,
              borderRadius: RADIUS.md,
              borderCurve: "continuous",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.primarySoft,
            }}
          >
            <Ionicons name="calendar" size={26} color={colors.primary} />
          </View>
        )}

        <View style={{ flex: 1, minWidth: 0, justifyContent: "space-between", paddingVertical: 2 }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
            <Badge
              label={registration.paymentStatus}
              tone={getPaymentTone(registration.paymentStatus)}
              size="sm"
            />
            {session?.mode ? (
              <Badge
                label={session.mode}
                tone={session.mode === "Online" ? "info" : "neutral"}
                size="sm"
              />
            ) : null}
          </View>

          <Text
            style={{
              marginTop: 6,
              fontFamily: "Poppins-SemiBold",
              fontSize: 14,
              lineHeight: 20,
              color: colors.ink,
            }}
            numberOfLines={2}
          >
            {title}
          </Text>
        </View>
      </View>

      <View
        style={{
          marginTop: SPACING.md,
          paddingTop: SPACING.md,
          borderTopWidth: 1,
          borderTopColor: colors.separator,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: SPACING.md,
        }}
      >
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Ionicons name="time-outline" size={14} color={colors.primary} />
            <Text
              style={{
                flex: 1,
                fontFamily: "Poppins-Medium",
                fontSize: 12,
                color: colors.inkSecondary,
                fontVariant: ["tabular-nums"],
                includeFontPadding: false,
              }}
              numberOfLines={1}
            >
              {formatDateTime(registration.selectedDate)}
            </Text>
          </View>
          <Text
            style={{
              marginTop: 4,
              fontFamily: "Poppins-SemiBold",
              fontSize: 12.5,
              color: colors.ink,
              fontVariant: ["tabular-nums"],
              includeFontPadding: false,
            }}
          >
            Fee: {formatCurrency(price)}
          </Text>
        </View>

        {sessionId ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Reschedule ${title}`}
            onPress={() => onReschedule(sessionId)}
            android_ripple={{ color: colors.ripple, borderless: false }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              minHeight: 38,
              paddingHorizontal: 14,
              borderRadius: RADIUS.md,
              borderWidth: 1,
              borderColor: colors.primaryBorder,
              backgroundColor: colors.primarySoft,
            }}
          >
            <Ionicons name="calendar-outline" size={14} color={colors.primary} />
            <Text
              style={{
                fontFamily: "Poppins-SemiBold",
                fontSize: 12,
                color: colors.primary,
                includeFontPadding: false,
              }}
            >
              Reschedule
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
});
