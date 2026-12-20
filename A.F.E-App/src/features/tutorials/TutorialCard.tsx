import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { memo } from "react";
import { Pressable, Text, View } from "react-native";
import type { Tutorial } from "@/src/types/tutorial";
import { formatDate } from "@/src/utils/format";

interface TutorialCardProps {
  tutorial: Tutorial;
  onPress: (tutorial: Tutorial) => void;
}

export const TutorialCard = memo(function TutorialCard({
  tutorial,
  onPress,
}: TutorialCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Watch ${tutorial.title}`}
      onPress={() => onPress(tutorial)}
      style={({ pressed }) => ({
        opacity: pressed ? 0.92 : 1,
        transform: [{ scale: pressed ? 0.98 : 1 }],
      })}
      className="flex-1 overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <View className="relative h-28 w-full bg-surface-muted">
        <Image
          source={{ uri: tutorial.thumbnailUrl }}
          style={{ width: "100%", height: "100%" }}
          contentFit="cover"
          transition={200}
        />
        <View className="absolute inset-0 items-center justify-center bg-slate-950/25">
          <View className="h-10 w-10 items-center justify-center rounded-full bg-primary/95">
            <Ionicons name="play" size={18} color="#FFFFFF" style={{ marginLeft: 2 }} />
          </View>
        </View>
      </View>

      <View className="p-3">
        <Text
          className="font-poppins-bold text-xs text-ink leading-4"
          numberOfLines={2}
        >
          {tutorial.title}
        </Text>
        <Text className="mt-1.5 font-poppins-regular text-[11px] text-ink-muted">
          {tutorial.createdAt ? formatDate(tutorial.createdAt) : "Tutorial"}
        </Text>
      </View>
    </Pressable>
  );
});
