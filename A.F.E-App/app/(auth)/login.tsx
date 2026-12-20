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
import { AppCard } from "@/src/components/ui/AppCard";
import { AppInput } from "@/src/components/ui/AppInput";
import { APP_BRAND, ASSETS, RADIUS, SPACING } from "@/src/config/theme";
import { useAppDispatch } from "@/src/hooks/use-redux";
import { useTheme } from "@/src/hooks/use-theme";
import { useLoginUserMutation } from "@/src/store/endpoints/auth.api";
import { setCredentials } from "@/src/store/slices/auth.slice";
import { getApiErrorMessage } from "@/src/utils/format";
import { toast } from "@/src/utils/toast";
import { saveToken } from "@/src/utils/token";
import { REGEX } from "@/src/utils/validation";

export default function LoginScreen() {
  const { colors, card } = useTheme();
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
      toast.error(
        "Sign in failed",
        getApiErrorMessage(err, "Invalid email or password")
      );
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            padding: SPACING.lg,
            paddingVertical: SPACING["2xl"],
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={{
              width: "100%",
              maxWidth: 440,
              alignSelf: "center",
            }}
          >
            <View
              style={{
                marginBottom: SPACING["2xl"],
                alignItems: "center",
              }}
            >
              <View
                style={{
                  marginBottom: SPACING.lg,
                  height: 68,
                  width: 68,
                  borderRadius: RADIUS.xl,
                  borderCurve: "continuous",
                  overflow: "hidden",
                  padding: 6,
                  ...card,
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
                  fontFamily: "Poppins-Bold",
                  fontSize: 23,
                  lineHeight: 29,
                  letterSpacing: -0.3,
                  color: colors.ink,
                  includeFontPadding: false,
                }}
              >
                Sign in to {APP_BRAND.shortName}
              </Text>
              <Text
                style={{
                  marginTop: SPACING.xs,
                  textAlign: "center",
                  fontFamily: "Poppins-Regular",
                  fontSize: 13,
                  color: colors.inkMuted,
                }}
              >
                {APP_BRAND.fullName}
              </Text>
            </View>

            <AppCard style={{ gap: SPACING.lg, padding: SPACING.xl }}>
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
                returnKeyType="next"
                leftIcon="mail-outline"
                error={errors.email}
              />

              <AppInput
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                isPassword
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                leftIcon="lock-closed-outline"
                error={errors.password}
              />

              <View style={{ alignItems: "flex-end", marginTop: -SPACING.xs }}>
                <Link href="/(auth)/forgot_password" asChild>
                  <Pressable hitSlop={8}>
                    <Text
                      style={{
                        fontFamily: "Poppins-SemiBold",
                        fontSize: 12,
                        color: colors.primary,
                      }}
                    >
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
            </AppCard>

            <View
              style={{
                marginTop: SPACING["2xl"],
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <Text
                style={{
                  fontFamily: "Poppins-Regular",
                  fontSize: 13,
                  color: colors.inkMuted,
                }}
              >
                New to {APP_BRAND.shortName}?
              </Text>
              <Link href="/(auth)/register" asChild>
                <Pressable hitSlop={8}>
                  <Text
                    style={{
                      fontFamily: "Poppins-SemiBold",
                      fontSize: 13,
                      color: colors.primary,
                    }}
                  >
                    Create account
                  </Text>
                </Pressable>
              </Link>
            </View>

            <View style={{ marginTop: SPACING.lg, alignItems: "center" }}>
              <Link href="/(auth)/terms_agree" asChild>
                <Pressable hitSlop={8}>
                  <Text
                    style={{
                      fontFamily: "Poppins-Regular",
                      fontSize: 12,
                      color: colors.inkMuted,
                      textDecorationLine: "underline",
                    }}
                  >
                    Terms of Service & Privacy Policy
                  </Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
