import React, { useEffect } from "react";
import { View, type ViewStyle } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { RADIUS, SPACING } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";

interface SkeletonProps {
  className?: string;
  style?: ViewStyle;
}

/** UI-thread Reanimated shimmer respecting system reduced-motion preferences. */
export function Skeleton({ className = "", style }: SkeletonProps) {
  const { colors } = useTheme();
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.set(
      withRepeat(
        withTiming(0.9, {
          duration: 820,
          easing: Easing.inOut(Easing.ease),
          reduceMotion: ReduceMotion.System,
        }),
        -1,
        true
      )
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
  }));

  return (
    <Animated.View
      style={[
        {
          backgroundColor: colors.border,
          borderRadius: RADIUS.md,
          borderCurve: "continuous",
        },
        animatedStyle,
        style,
      ]}
      className={className}
    />
  );
}

export function SessionCardSkeleton() {
  const { colors, card } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        width: "100%",
        minWidth: 0,
        overflow: "hidden",
        borderRadius: RADIUS.lg,
        borderCurve: "continuous",
        ...card,
      }}
    >
      <Skeleton style={{ width: "100%", aspectRatio: 16 / 10, borderRadius: 0 }} />
      <View style={{ padding: SPACING.md, gap: SPACING.sm }}>
        <Skeleton style={{ height: 15, width: "90%" }} />
        <Skeleton style={{ height: 12, width: "62%" }} />
        <View
          style={{
            marginTop: SPACING.xs,
            paddingTop: 10,
            borderTopWidth: 1,
            borderTopColor: colors.separator,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Skeleton style={{ height: 18, width: 48 }} />
          <Skeleton style={{ height: 28, width: 56, borderRadius: RADIUS.sm }} />
        </View>
      </View>
    </View>
  );
}

export function TutorialCardSkeleton() {
  const { card } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        width: "100%",
        minWidth: 0,
        overflow: "hidden",
        borderRadius: RADIUS.lg,
        borderCurve: "continuous",
        ...card,
      }}
    >
      <Skeleton style={{ width: "100%", aspectRatio: 16 / 10, borderRadius: 0 }} />
      <View style={{ padding: SPACING.md, gap: SPACING.sm }}>
        <Skeleton style={{ height: 15, width: "92%" }} />
        <Skeleton style={{ height: 11, width: "52%" }} />
      </View>
    </View>
  );
}
