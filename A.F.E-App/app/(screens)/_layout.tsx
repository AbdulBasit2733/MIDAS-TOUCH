import { Stack } from "expo-router";
import React from "react";
import { COLORS } from "@/src/config/theme";

export default function ScreensLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: COLORS.canvas },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="form" />
      <Stack.Screen name="watch_tutorial" />
    </Stack>
  );
}
