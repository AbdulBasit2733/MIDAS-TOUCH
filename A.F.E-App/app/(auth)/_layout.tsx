import { Stack } from "expo-router";
import React from "react";
import { COLORS } from "@/src/config/theme";

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.canvas },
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
