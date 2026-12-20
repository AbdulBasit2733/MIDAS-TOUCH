import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { APP_BRAND, ASSETS, RADIUS, SPACING } from "@/src/config/theme";
import { useAppSelector } from "@/src/hooks/use-redux";
import { useTheme } from "@/src/hooks/use-theme";

export default function WelcomeSplashScreen() {
  const { colors, raised } = useTheme();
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
    <SafeAreaView
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: colors.canvas,
        paddingHorizontal: SPACING["3xl"],
        paddingVertical: SPACING["4xl"],
      }}
    >
      <View />

      <View style={{ alignItems: "center", maxWidth: 320 }}>
        <View
          style={{
            marginBottom: SPACING["2xl"],
            height: 104,
            width: 104,
            borderRadius: RADIUS.sheet,
            borderCurve: "continuous",
            overflow: "hidden",
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            padding: SPACING.sm,
            ...raised,
          }}
        >
          <Image
            source={ASSETS.logo}
            style={{ width: "100%", height: "100%" }}
            contentFit="contain"
          />
        </View>
        <Text
          style={{
            fontFamily: "Poppins-ExtraBold",
            fontSize: 28,
            letterSpacing: 3,
            color: colors.primary,
            includeFontPadding: false,
          }}
        >
          {APP_BRAND.shortName}
        </Text>
        <Text
          style={{
            marginTop: SPACING.sm,
            textAlign: "center",
            fontFamily: "Poppins-SemiBold",
            fontSize: 16,
            lineHeight: 22,
            color: colors.ink,
          }}
        >
          {APP_BRAND.fullName}
        </Text>
        <Text
          style={{
            marginTop: SPACING.xs + 2,
            textAlign: "center",
            fontFamily: "Poppins-Regular",
            fontSize: 13,
            lineHeight: 19,
            color: colors.inkMuted,
          }}
        >
          {APP_BRAND.tagline}
        </Text>
      </View>

      <View style={{ alignItems: "center", gap: 10 }}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text
          style={{
            fontFamily: "Poppins-Medium",
            fontSize: 12,
            color: colors.inkMuted,
            includeFontPadding: false,
          }}
        >
          Preparing your workspace...
        </Text>
      </View>
    </SafeAreaView>
  );
}
