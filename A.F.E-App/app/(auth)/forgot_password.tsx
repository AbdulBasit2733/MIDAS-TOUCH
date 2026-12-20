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
import { SectionHeader } from "@/src/components/layout/SectionHeader";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppInput } from "@/src/components/ui/AppInput";
import { useForgotPasswordMutation } from "@/src/store/endpoints/auth.api";
import { getApiErrorMessage } from "@/src/utils/format";
import { toast } from "@/src/utils/toast";
import { REGEX } from "@/src/utils/validation";

export default function ForgotPasswordScreen() {
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();

  const handleSubmit = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!REGEX.email.test(trimmed)) {
      setError("Enter a valid registered email address");
      return;
    }
    setError(undefined);

    try {
      const res = await forgotPassword({ email: trimmed }).unwrap();
      toast.success(
        "Reset link sent",
        res.message || "Check your email inbox for instructions."
      );
      router.replace("/(auth)/login");
    } catch (err) {
      toast.error("Request failed", getApiErrorMessage(err));
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <SectionHeader
        title="Forgot Password"
        subtitle="We will email you a password reset link"
        onBack={() => router.back()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingTop: 32 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="rounded-2xl border border-border bg-surface p-5 gap-4">
            <Text className="font-poppins-regular text-sm text-ink-muted leading-5">
              Enter the email address associated with your A.F.E account. If an account exists, you will receive a link to set a new password.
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
              error={error}
            />

            <AppButton
              label={isLoading ? "Sending link..." : "Send Reset Link"}
              onPress={handleSubmit}
              loading={isLoading}
              size="lg"
              fullWidth
            />
          </View>

          <View className="mt-6 flex-row items-center justify-center gap-1.5">
            <Text className="font-poppins-regular text-sm text-ink-muted">
              Remembered your password?
            </Text>
            <Link href="/(auth)/login" asChild>
              <Pressable hitSlop={8}>
                <Text className="font-poppins-bold text-sm text-primary">
                  Back to sign in
                </Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
