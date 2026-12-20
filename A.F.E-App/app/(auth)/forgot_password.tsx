import { Ionicons } from "@expo/vector-icons";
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
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";
import { SectionHeader } from "@/src/components/layout/SectionHeader";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppCard } from "@/src/components/ui/AppCard";
import { AppInput } from "@/src/components/ui/AppInput";
import { RADIUS, SPACING } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";
import { useForgotPasswordMutation } from "@/src/store/endpoints/auth.api";
import { getApiErrorMessage } from "@/src/utils/format";
import { toast } from "@/src/utils/toast";
import { success as hapticSuccess } from "@/src/utils/haptics";
import { REGEX } from "@/src/utils/validation";

export default function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [sentTo, setSentTo] = useState<string | null>(null);

  const handleSubmit = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!REGEX.email.test(trimmed)) {
      setError("Enter a valid registered email address");
      return;
    }
    setError(undefined);

    try {
      const res = await forgotPassword({ email: trimmed }).unwrap();
      setSentTo(trimmed);
      hapticSuccess();
      toast.success(
        "Reset link sent",
        res.message || "Check your email inbox for instructions."
      );
    } catch (err) {
      toast.error("Request failed", getApiErrorMessage(err));
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}>
      <SectionHeader
        title="Forgot Password"
        subtitle="We will email you a password reset link"
        onBack={() => router.back()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            padding: SPACING.lg,
            paddingTop: SPACING["2xl"] + 4,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ width: "100%", maxWidth: 440, alignSelf: "center" }}>
            {sentTo ? (
              <Animated.View
                entering={FadeInDown.duration(240).reduceMotion(
                  ReduceMotion.System
                )}
              >
              <AppCard
                style={{
                  alignItems: "center",
                  gap: SPACING.md,
                  padding: SPACING["2xl"],
                }}
              >
                <View
                  style={{
                    height: 60,
                    width: 60,
                    borderRadius: RADIUS.xl,
                    borderCurve: "continuous",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: colors.successSoft,
                    borderWidth: 1,
                    borderColor: colors.successBorder,
                  }}
                >
                  <Ionicons
                    name="mail-unread-outline"
                    size={28}
                    color={colors.success}
                  />
                </View>

                <Text
                  style={{
                    fontFamily: "Poppins-SemiBold",
                    fontSize: 18,
                    color: colors.ink,
                    textAlign: "center",
                  }}
                >
                  Check your inbox
                </Text>

                <Text
                  style={{
                    fontFamily: "Poppins-Regular",
                    fontSize: 13.5,
                    lineHeight: 20,
                    color: colors.inkMuted,
                    textAlign: "center",
                  }}
                >
                  If an A.F.E account exists for{" "}
                  <Text
                    style={{
                      fontFamily: "Poppins-SemiBold",
                      color: colors.ink,
                    }}
                  >
                    {sentTo}
                  </Text>
                  , we have sent a password reset link.
                </Text>

                <View style={{ width: "100%", paddingTop: SPACING.sm, gap: SPACING.sm }}>
                  <AppButton
                    label="Back to Sign In"
                    onPress={() => router.replace("/(auth)/login")}
                    size="lg"
                    fullWidth
                  />
                  <AppButton
                    label="Try another email"
                    variant="ghost"
                    size="sm"
                    onPress={() => {
                      setSentTo(null);
                      setEmail("");
                    }}
                    fullWidth
                  />
                </View>
              </AppCard>
              </Animated.View>
            ) : (
              <>
              <AppCard style={{ gap: SPACING.lg, padding: SPACING.xl }}>
                  <Text
                    style={{
                      fontFamily: "Poppins-Regular",
                      fontSize: 13.5,
                      lineHeight: 20,
                      color: colors.inkMuted,
                    }}
                  >
                    Enter the email address associated with your A.F.E account.
                    If an account exists, you will receive a link to set a new
                    password.
                  </Text>

                  <AppInput
                    label="Registered Email"
                    placeholder="you@example.com"
                    value={email}
                    onChangeText={(text) => {
                      setEmail(text);
                      if (error) setError(undefined);
                    }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    leftIcon="mail-outline"
                    returnKeyType="done"
                    onSubmitEditing={handleSubmit}
                    error={error}
                  />

                  <AppButton
                    label={isLoading ? "Sending link..." : "Send Reset Link"}
                    onPress={handleSubmit}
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
                    Remembered your password?
                  </Text>
                  <Link href="/(auth)/login" asChild>
                    <Pressable hitSlop={8}>
                      <Text
                        style={{
                          fontFamily: "Poppins-SemiBold",
                          fontSize: 13,
                          color: colors.primary,
                        }}
                      >
                        Back to sign in
                      </Text>
                    </Pressable>
                  </Link>
                </View>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
