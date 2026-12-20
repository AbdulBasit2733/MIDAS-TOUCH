import React, { useEffect, useState } from "react";
import { Animated, View, type ViewStyle } from "react-native";

interface SkeletonProps {
  className?: string;
  style?: ViewStyle;
}

export function Skeleton({ className = "", style }: SkeletonProps) {
  const [opacity] = useState(() => new Animated.Value(0.5));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.5,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[{ opacity }, style]}
      className={`rounded-xl bg-border ${className}`}
    />
  );
}

export function SessionCardSkeleton() {
  return (
    <View className="overflow-hidden rounded-2xl border border-border bg-surface mb-4">
      <Skeleton className="h-44 w-full rounded-none" />
      <View className="p-4 gap-2.5">
        <View className="flex-row gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </View>
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <View className="mt-1 flex-row items-center justify-between pt-2 border-t border-border">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-9 w-28 rounded-xl" />
        </View>
      </View>
    </View>
  );
}
