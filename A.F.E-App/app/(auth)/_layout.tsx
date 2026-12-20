import { Stack } from "expo-router";
import React from "react";
import { useTheme } from "@/src/hooks/use-theme";

export default function AuthLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.canvas },
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="forgot_password" />
      <Stack.Screen name="terms_agree" />
    </Stack>
  );
}
