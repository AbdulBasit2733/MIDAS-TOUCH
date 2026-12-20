import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { memo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { RADIUS, SPACING } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";
import type { Tutorial } from "@/src/types/tutorial";
import { formatDate } from "@/src/utils/format";

interface TutorialCardProps {
  tutorial: Tutorial;
  compact?: boolean;
  onPress: (tutorial: Tutorial) => void;
}

/** Pure flex 100%-width tutorial card — never overflows FlatList column slots. */
export const TutorialCard = memo(function TutorialCard({
  tutorial,
  compact = false,
  onPress,
}: TutorialCardProps) {
  const { colors, raised, card } = useTheme();
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Watch ${tutorial.title}`}
      onPress={() => onPress(tutorial)}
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
            source={{ uri: tutorial.thumbnailUrl }}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
            transition={200}
          />
          <View
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(11, 16, 32, 0.28)",
            }}
          >
            <View
              style={{
                height: compact ? 34 : 40,
                width: compact ? 34 : 40,
                borderRadius: RADIUS.full,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: colors.primary,
                ...raised,
              }}
            >
              {/* 2px optical nudge to center play triangle */}
              <Ionicons
                name="play"
                size={compact ? 15 : 18}
                color={colors.onPrimary}
                style={{ marginLeft: 2 }}
              />
            </View>
          </View>
        </View>

        <View
          style={{
            flex: 1,
            minWidth: 0,
            justifyContent: "space-between",
            padding: compact ? 10 : SPACING.md,
            gap: SPACING.sm,
          }}
        >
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
            {tutorial.title}
          </Text>
          <Text
            style={{
              fontFamily: "Poppins-Regular",
              fontSize: 11,
              color: colors.inkMuted,
              fontVariant: ["tabular-nums"],
              includeFontPadding: false,
            }}
            numberOfLines={1}
          >
            {tutorial.createdAt ? formatDate(tutorial.createdAt) : "Tutorial"}
          </Text>
        </View>
      </View>
    </Pressable>
  );
});
