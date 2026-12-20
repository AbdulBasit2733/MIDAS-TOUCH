import { Image } from "expo-image";
import { Link, router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppInput } from "@/src/components/ui/AppInput";
import { APP_BRAND, ASSETS } from "@/src/config/theme";
import { useAppDispatch } from "@/src/hooks/use-redux";
import { useLoginUserMutation } from "@/src/store/endpoints/auth.api";
import { setCredentials } from "@/src/store/slices/auth.slice";
import { getApiErrorMessage } from "@/src/utils/format";
import { toast } from "@/src/utils/toast";
import { saveToken } from "@/src/utils/token";
import { REGEX } from "@/src/utils/validation";

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const [loginUser, { isLoading }] = useLoginUserMutation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const handleLogin = async () => {
    const nextErrors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim().toLowerCase();

    if (!REGEX.email.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address";
    }
    if (!password) {
      nextErrors.password = "Password is required";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      const res = await loginUser({ email: trimmedEmail, password }).unwrap();
      if (res.token && res.user) {
        await saveToken(res.token);
        dispatch(setCredentials({ user: res.user, token: res.token }));
        toast.success("Welcome back", `Signed in as ${res.user.firstname}`);
        router.replace("/(tabs)");
      } else {
        toast.error("Sign in failed", res.message || "Unexpected server response");
      }
    } catch (err) {
      toast.error("Sign in failed", getApiErrorMessage(err, "Invalid email or password"));
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 20 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="mb-8 items-center">
            <View className="mb-4 h-16 w-16 overflow-hidden rounded-2xl border border-border bg-surface p-1.5">
              <Image
                source={ASSETS.logo}
                style={{ width: "100%", height: "100%" }}
                contentFit="contain"
              />
            </View>
            <Text className="font-poppins-bold text-2xl text-ink tracking-tight">
              Sign in to {APP_BRAND.shortName}
            </Text>
            <Text className="mt-1 text-center font-poppins-regular text-sm text-ink-muted">
              {APP_BRAND.fullName}
            </Text>
          </View>

          <View className="rounded-2xl border border-border bg-surface p-5 gap-4">
            <AppInput
              label="Email Address"
              placeholder="you@example.com"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              leftIcon="mail-outline"
              error={errors.email}
            />

            <AppInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              isPassword
              autoCapitalize="none"
              leftIcon="lock-closed-outline"
              error={errors.password}
            />

            <View className="items-end -mt-1">
              <Link href="/(auth)/forgot_password" asChild>
                <Pressable hitSlop={8}>
                  <Text className="font-poppins-medium text-xs text-primary">
                    Forgot password?
                  </Text>
                </Pressable>
              </Link>
            </View>

            <AppButton
              label={isLoading ? "Signing in..." : "Sign In"}
              onPress={handleLogin}
              loading={isLoading}
              size="lg"
              fullWidth
            />
          </View>

          <View className="mt-6 flex-row items-center justify-center gap-1.5">
            <Text className="font-poppins-regular text-sm text-ink-muted">
              New to {APP_BRAND.shortName}?
            </Text>
            <Link href="/(auth)/register" asChild>
              <Pressable hitSlop={8}>
                <Text className="font-poppins-bold text-sm text-primary">
                  Create account
                </Text>
              </Pressable>
            </Link>
          </View>

          <View className="mt-5 items-center">
            <Link href="/(auth)/terms_agree" asChild>
              <Pressable hitSlop={8}>
                <Text className="font-poppins-regular text-xs text-ink-muted underline">
                  Terms of Service & Privacy Policy
                </Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
