import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { memo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Badge } from "@/src/components/ui/Badge";
import { RADIUS, SPACING } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";
import type { Session } from "@/src/types/session";
import { formatCurrency, formatDate } from "@/src/utils/format";

interface SessionCardProps {
  session: Session;
  isRegistered?: boolean;
  compact?: boolean;
  onPress: (session: Session) => void;
}

/** Pure flex 100%-width card — never overflows parent FlatList column slot. */
export const SessionCard = memo(function SessionCard({
  session,
  isRegistered = false,
  compact = false,
  onPress,
}: SessionCardProps) {
  const { colors, card, isDark } = useTheme();
  const [pressed, setPressed] = useState(false);
  const isDdfpl = session.sessionType === "DDFPL";
  const nextSlot = session.dateTimes?.[0];
  const bodyPad = compact ? 10 : SPACING.md;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${session.title}`}
      onPress={() => onPress(session)}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={{
        flex: 1,
        width: "100%",
        minWidth: 0,
        borderRadius: RADIUS.lg,
        ...card,
        opacity: pressed ? 0.92 : 1,
        transform: [{ scale: pressed ? 0.985 : 1 }],
      }}
    >
      <View
        style={{
          flex: 1,
          width: "100%",
          minWidth: 0,
          overflow: "hidden",
          borderRadius: RADIUS.lg,
          borderCurve: "continuous",
        }}
      >
        <View
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: 16 / 10,
            backgroundColor: colors.border,
          }}
        >
          <Image
            source={{ uri: session.thumbnail }}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
            transition={200}
          />
          <View
            style={{
              position: "absolute",
              left: SPACING.sm,
              top: SPACING.sm,
              maxWidth: isRegistered ? "72%" : "88%",
            }}
          >
            <Badge
              label={isDdfpl ? "DDFPL" : "Standard"}
              tone={isDdfpl ? "warning" : "indigo"}
              size="sm"
            />
          </View>
          {isRegistered ? (
            <View
              style={{
                position: "absolute",
                right: SPACING.sm,
                top: SPACING.sm,
                height: 22,
                width: 22,
                borderRadius: RADIUS.full,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: colors.success,
              }}
            >
              <Ionicons name="checkmark" size={13} color={isDark ? colors.canvas : colors.onDark} />
            </View>
          ) : null}
        </View>

        <View
          style={{
            flex: 1,
            minWidth: 0,
            justifyContent: "space-between",
            padding: bodyPad,
            gap: SPACING.sm,
          }}
        >
          <View style={{ gap: 6, minWidth: 0 }}>
            <Text
              style={{
                fontFamily: "Poppins-SemiBold",
                fontSize: compact ? 12.5 : 13.5,
                lineHeight: compact ? 17 : 19,
                color: colors.ink,
                includeFontPadding: false,
              }}
              numberOfLines={2}
            >
              {session.title}
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 4,
                minWidth: 0,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 3,
                  flexShrink: 1,
                  minWidth: 0,
                }}
              >
                <Ionicons
                  name={session.mode === "Online" ? "videocam-outline" : "location-outline"}
                  size={12}
                  color={colors.primary}
                />
                <Text
                  style={{
                    fontFamily: "Poppins-Medium",
                    fontSize: 11,
                    color: colors.inkMuted,
                    includeFontPadding: false,
                    flexShrink: 1,
                  }}
                  numberOfLines={1}
                >
                  {session.mode}
                </Text>
              </View>
              {nextSlot ? (
                <Text
                  style={{
                    fontFamily: "Poppins-Regular",
                    fontSize: 11,
                    color: colors.inkSubtle,
                    fontVariant: ["tabular-nums"],
                    includeFontPadding: false,
                    flexShrink: 0,
                  }}
                  numberOfLines={1}
                >
                  {formatDate(nextSlot, "MMM d")}
                </Text>
              ) : null}
            </View>
          </View>

          <View
            style={{
              marginTop: 4,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 6,
              minWidth: 0,
            }}
          >
            <Text
              style={{
                flex: 1,
                minWidth: 0,
                fontFamily: "Poppins-Bold",
                fontSize: compact ? 12.5 : 14,
                color: colors.ink,
                fontVariant: ["tabular-nums"],
                includeFontPadding: false,
              }}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {formatCurrency(session.price)}
            </Text>
            <View
              style={{
                flexShrink: 0,
                height: compact ? 28 : 30,
                paddingHorizontal: compact ? 8 : 10,
                borderRadius: RADIUS.sm,
                borderCurve: "continuous",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isRegistered ? colors.primarySoft : colors.primary,
                borderWidth: isRegistered ? 1 : 0,
                borderColor: colors.primaryBorder,
              }}
            >
              <Text
                style={{
                  fontFamily: "Poppins-SemiBold",
                  fontSize: compact ? 10.5 : 11,
                  color: isRegistered ? colors.primary : colors.onPrimary,
                  includeFontPadding: false,
                }}
                numberOfLines={1}
              >
                {isRegistered ? "Edit" : "Enroll"}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
});
