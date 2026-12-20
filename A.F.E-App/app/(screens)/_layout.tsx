import { Stack } from "expo-router";
import React from "react";
import { useTheme } from "@/src/hooks/use-theme";

export default function ScreensLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: colors.canvas },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="form" />
      <Stack.Screen name="watch_tutorial" />
    </Stack>
  );
}
