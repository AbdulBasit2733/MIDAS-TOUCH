import "../global.css";
import { Ionicons } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast, { BaseToast, ErrorToast, type ToastConfig } from "react-native-toast-message";
import { Provider } from "react-redux";
import { ErrorBoundary } from "@/src/components/ui/ErrorBoundary";
import { getThemeColors, type ThemeColors } from "@/src/config/theme";
import { useNetworkStatus } from "@/src/hooks/use-network-status";
import { useAppDispatch, useAppSelector } from "@/src/hooks/use-redux";
import { useTheme } from "@/src/hooks/use-theme";
import { useLazyCheckUserAuthQuery } from "@/src/store/endpoints/auth.api";
import {
  logoutState,
  setBootstrapping,
  setCredentials,
} from "@/src/store/slices/auth.slice";
import { store } from "@/src/store/store";
import { clearToken, getToken } from "@/src/utils/token";

SplashScreen.preventAutoHideAsync().catch(() => {});

function buildToastConfig(colors: ThemeColors): ToastConfig {
  const base = {
    backgroundColor: colors.elevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  };
  const text1 = {
    fontFamily: "Poppins-SemiBold",
    fontSize: 13,
    color: colors.ink,
  };
  const text2 = {
    fontFamily: "Poppins-Regular",
    fontSize: 12,
    color: colors.inkMuted,
  };

  return {
    success: (props) => (
      <BaseToast
        {...props}
        style={{ ...base, borderLeftColor: colors.success }}
        text1Style={text1}
        text2Style={text2}
      />
    ),
    error: (props) => (
      <ErrorToast
        {...props}
        style={{ ...base, borderLeftColor: colors.danger }}
        text1Style={text1}
        text2Style={text2}
      />
    ),
    info: (props) => (
      <BaseToast
        {...props}
        style={{ ...base, borderLeftColor: colors.primary }}
        text1Style={text1}
        text2Style={text2}
      />
    ),
  };
}

function OfflineBanner() {
  const { isConnected } = useNetworkStatus();
  const { colors, isDark } = useTheme();
  if (isConnected) return null;
  const onBanner = isDark ? colors.canvas : colors.onDark;
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: colors.danger,
        paddingHorizontal: 16,
        paddingVertical: 6,
      }}
    >
      <Ionicons name="cloud-offline-outline" size={14} color={onBanner} />
      <Text
        style={{
          fontFamily: "Poppins-Medium",
          fontSize: 12,
          color: onBanner,
          includeFontPadding: false,
        }}
      >
        No internet connection
      </Text>
    </View>
  );
}

function AppNavigator() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const segments = useSegments();
  const { colors, isDark, scheme } = useTheme();
  const { isAuthenticated, isBootstrapping } = useAppSelector((state) => state.auth);
  const [checkAuth] = useLazyCheckUserAuthQuery();

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const token = await getToken();
        if (!token) {
          if (active) dispatch(logoutState());
          return;
        }
        const res = await checkAuth().unwrap();
        if (active && res.data) {
          dispatch(setCredentials({ user: res.data, token }));
        } else if (active) {
          await clearToken();
          dispatch(logoutState());
        }
      } catch {
        await clearToken();
        if (active) dispatch(logoutState());
      } finally {
        if (active) dispatch(setBootstrapping(false));
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, [checkAuth, dispatch]);

  useEffect(() => {
    if (isBootstrapping) return;

    const segs = segments as readonly string[];
    const topSegment = segs[0];
    const inAuthGroup = topSegment === "(auth)";
    const isTermsPage =
      topSegment === "(auth)" && segs[1] === "terms_agree";

    if (!isAuthenticated && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (isAuthenticated && inAuthGroup && !isTermsPage) {
      router.replace("/(tabs)");
    }
  }, [isAuthenticated, isBootstrapping, router, segments]);

  const toastConfig = buildToastConfig(getThemeColors(scheme));

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <OfflineBanner />
      <Stack screenOptions={{ headerShown: false, animation: "fade" }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(screens)" />
      </Stack>
      <Toast config={toastConfig} />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    "Poppins-Regular": require("../assets/fonts/Poppins-Regular.ttf"),
    "Poppins-Medium": require("../assets/fonts/Poppins-Medium.ttf"),
    "Poppins-SemiBold": require("../assets/fonts/Poppins-SemiBold.ttf"),
    "Poppins-Bold": require("../assets/fonts/Poppins-Bold.ttf"),
    "Poppins-ExtraBold": require("../assets/fonts/Poppins-ExtraBold.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Provider store={store}>
          <ErrorBoundary>
            <AppNavigator />
          </ErrorBoundary>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
