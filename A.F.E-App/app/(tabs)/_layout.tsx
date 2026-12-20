import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import * as Haptics from "expo-haptics";
import React from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppHeader } from "@/src/components/layout/AppHeader";
import { RADIUS } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";

function TabBarIcon({
  name,
  focused,
  color,
}: {
  name: keyof typeof Ionicons.glyphMap;
  focused: boolean;
  color: unknown;
}) {
  const { colors } = useTheme();
  const iconColor = typeof color === "string" ? color : colors.primary;
  return (
    <View
      style={{
        width: 56,
        height: 30,
        borderRadius: RADIUS.full,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: focused ? colors.primarySoft : "transparent",
      }}
    >
      <Ionicons name={name} size={21} color={iconColor} />
    </View>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const bottomPad = Math.max(insets.bottom, 8);

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <AppHeader />
      <Tabs
        screenListeners={{
          tabPress: () => {
            Haptics.selectionAsync().catch(() => {});
          },
        }}
        screenOptions={{
          headerShown: false,
          animation: "none",
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.inkMuted,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            height: 60 + bottomPad,
            paddingTop: 8,
            paddingBottom: bottomPad,
          },
          tabBarLabelStyle: {
            fontFamily: "Poppins-Medium",
            fontSize: 11,
            marginTop: 2,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Sessions",
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon
                name={focused ? "calendar" : "calendar-outline"}
                focused={focused}
                color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="tutorials"
          options={{
            title: "Tutorials",
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon
                name={focused ? "play-circle" : "play-circle-outline"}
                focused={focused}
                color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="registered"
          options={{
            title: "Bookings",
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon
                name={focused ? "bookmark" : "bookmark-outline"}
                focused={focused}
                color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, focused }) => (
              <TabBarIcon
                name={focused ? "person" : "person-outline"}
                focused={focused}
                color={color}
              />
            ),
          }}
        />
      </Tabs>
    </View>
  );
}
