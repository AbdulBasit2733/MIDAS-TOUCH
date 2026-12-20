import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { APP_BRAND, ASSETS, COLORS } from "@/src/config/theme";
import { useAppSelector } from "@/src/hooks/use-redux";

export default function WelcomeSplashScreen() {
  const { isAuthenticated, isBootstrapping } = useAppSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isBootstrapping) return;
    if (isAuthenticated) {
      router.replace("/(tabs)");
    } else {
      router.replace("/(auth)/login");
    }
  }, [isAuthenticated, isBootstrapping]);

  return (
    <SafeAreaView className="flex-1 items-center justify-between bg-canvas px-8 py-16">
      <View />

      <View className="items-center">
        <View className="mb-6 h-28 w-28 overflow-hidden rounded-3xl border border-border bg-surface p-2">
          <Image
            source={ASSETS.logo}
            style={{ width: "100%", height: "100%" }}
            contentFit="contain"
          />
        </View>
        <Text className="font-poppins-extrabold text-3xl tracking-widest text-primary">
          {APP_BRAND.shortName}
        </Text>
        <Text className="mt-2 text-center font-poppins-bold text-lg text-ink">
          {APP_BRAND.fullName}
        </Text>
        <Text className="mt-1.5 text-center font-poppins-regular text-sm text-ink-muted">
          {APP_BRAND.tagline}
        </Text>
      </View>

      <View className="items-center gap-2.5">
        <ActivityIndicator size="small" color={COLORS.primary} />
        <Text className="font-poppins-medium text-xs text-ink-muted">
          Preparing your workspace...
        </Text>
      </View>
    </SafeAreaView>
  );
}
