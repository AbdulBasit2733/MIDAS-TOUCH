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
import { COLORS } from "@/src/config/theme";
import { useNetworkStatus } from "@/src/hooks/use-network-status";
import { useAppDispatch, useAppSelector } from "@/src/hooks/use-redux";
import { useLazyCheckUserAuthQuery } from "@/src/store/endpoints/auth.api";
import {
  logoutState,
  setBootstrapping,
  setCredentials,
} from "@/src/store/slices/auth.slice";
import { store } from "@/src/store/store";
import { clearToken, getToken } from "@/src/utils/token";

SplashScreen.preventAutoHideAsync().catch(() => {});

const toastConfig: ToastConfig = {
  success: (props) => (
    <BaseToast
      {...props}
      style={{
        borderLeftColor: COLORS.success,
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
      }}
      text1Style={{ fontFamily: "Poppins-Bold", fontSize: 13, color: COLORS.ink }}
      text2Style={{ fontFamily: "Poppins-Regular", fontSize: 12, color: COLORS.inkMuted }}
    />
  ),
  error: (props) => (
    <ErrorToast
      {...props}
      style={{
        borderLeftColor: COLORS.danger,
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
      }}
      text1Style={{ fontFamily: "Poppins-Bold", fontSize: 13, color: COLORS.ink }}
      text2Style={{ fontFamily: "Poppins-Regular", fontSize: 12, color: COLORS.inkMuted }}
    />
  ),
  info: (props) => (
    <BaseToast
      {...props}
      style={{
        borderLeftColor: COLORS.primary,
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
      }}
      text1Style={{ fontFamily: "Poppins-Bold", fontSize: 13, color: COLORS.ink }}
      text2Style={{ fontFamily: "Poppins-Regular", fontSize: 12, color: COLORS.inkMuted }}
    />
  ),
};

function OfflineBanner() {
  const { isConnected } = useNetworkStatus();
  if (isConnected) return null;
  return (
    <View className="flex-row items-center justify-center gap-2 bg-danger px-4 py-1.5">
      <Ionicons name="cloud-offline-outline" size={14} color="#FFFFFF" />
      <Text className="font-poppins-medium text-xs text-white">
        No internet connection
      </Text>
    </View>
  );
}

function AppNavigator() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const segments = useSegments();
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

  return (
    <View className="flex-1 bg-canvas">
      <OfflineBanner />
      <Stack screenOptions={{ headerShown: false, animation: "fade" }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(screens)" />
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    "Poppins-Regular": require("../assets/fonts/Poppins-Regular.ttf"),
    "Poppins-Medium": require("../assets/fonts/Poppins-Medium.ttf"),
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
            <StatusBar style="dark" />
            <AppNavigator />
            <Toast config={toastConfig} />
          </ErrorBoundary>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
