import { Image } from "expo-image";
import { router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { APP_BRAND, ASSETS, RADIUS } from "@/src/config/theme";
import { useAppSelector } from "@/src/hooks/use-redux";
import { useTheme } from "@/src/hooks/use-theme";

export function AppHeader() {
  const { colors } = useTheme();
  const { user } = useAppSelector((state) => state.auth);
  const fullName = [user?.firstname, user?.lastname].filter(Boolean).join(" ").trim();

  return (
    <SafeAreaView
      edges={["top"]}
      style={{
        backgroundColor: colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        zIndex: 10,
      }}
    >
      <View
        style={{
          height: 56,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          paddingHorizontal: 16,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go to Sessions home"
          onPress={() => router.navigate("/(tabs)")}
          android_ripple={{ color: colors.ripple, borderless: false }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            flexShrink: 0,
            paddingVertical: 4,
            paddingRight: 8,
            borderRadius: RADIUS.sm,
          }}
        >
          <Image
            source={ASSETS.logo}
            style={{ width: 34, height: 34 }}
            contentFit="contain"
          />
          <Text
            style={{
              fontFamily: "Poppins-ExtraBold",
              fontSize: 16,
              letterSpacing: 1,
              color: colors.primary,
              includeFontPadding: false,
            }}
          >
            {APP_BRAND.shortName}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          onPress={() => router.navigate("/(tabs)/profile")}
          android_ripple={{ color: colors.ripple, borderless: false }}
          style={{
            flex: 1,
            minWidth: 0,
            alignItems: "flex-end",
            justifyContent: "center",
            paddingHorizontal: 10,
            paddingVertical: 6,
            marginRight: -6,
            borderRadius: RADIUS.md,
          }}
        >
          <Text
            style={{
              fontFamily: "Poppins-SemiBold",
              fontSize: 12.5,
              color: colors.ink,
              includeFontPadding: false,
            }}
            numberOfLines={1}
          >
            {fullName || "Member"}
          </Text>
          {user?.email ? (
            <Text
              style={{
                marginTop: 1,
                fontFamily: "Poppins-Regular",
                fontSize: 11,
                color: colors.inkMuted,
                includeFontPadding: false,
              }}
              numberOfLines={1}
              ellipsizeMode="middle"
            >
              {user.email}
            </Text>
          ) : null}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
