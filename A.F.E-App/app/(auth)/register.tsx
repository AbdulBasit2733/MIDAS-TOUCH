import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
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
import { AppCheckbox } from "@/src/components/ui/AppCheckbox";
import { AppInput } from "@/src/components/ui/AppInput";
import { ChipGroup, type ChipOption } from "@/src/components/ui/ChipGroup";
import { COLORS } from "@/src/config/theme";
import { useRegisterUserMutation } from "@/src/store/endpoints/auth.api";
import type { Gender } from "@/src/types/user";
import { formatDate, getApiErrorMessage } from "@/src/utils/format";
import { toast } from "@/src/utils/toast";
import { isAtLeastAge, REGEX, validatePassword } from "@/src/utils/validation";

const GENDER_OPTIONS: ChipOption<Gender>[] = [
  { label: "Male", value: "Male" },
  { label: "Female", value: "Female" },
  { label: "Other", value: "Other" },
];

export default function RegisterScreen() {
  const [registerUser, { isLoading }] = useRegisterUserMutation();

  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [gender, setGender] = useState<Gender>("Male");
  const [dob, setDob] = useState<Date | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const maxDob = new Date();
  maxDob.setFullYear(maxDob.getFullYear() - 13);

  const handleRegister = async () => {
    const next: Record<string, string> = {};
    if (firstname.trim().length < 2) next.firstname = "At least 2 characters";
    if (lastname.trim().length < 2) next.lastname = "At least 2 characters";
    if (!REGEX.email.test(email.trim().toLowerCase())) {
      next.email = "Enter a valid email address";
    }
    const pwdError = validatePassword(password);
    if (pwdError) next.password = pwdError;
    if (!dob) {
      next.dob = "Please select your date of birth";
    } else if (!isAtLeastAge(dob.toISOString(), 13)) {
      next.dob = "You must be at least 13 years old";
    }
    if (!acceptedTerms) {
      next.terms = "Please accept the Terms & Privacy Policy";
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    try {
      const res = await registerUser({
        firstname: firstname.trim(),
        lastname: lastname.trim(),
        email: email.trim().toLowerCase(),
        password,
        gender,
        dob: dob!.toISOString().split("T")[0],
      }).unwrap();

      toast.success(
        "Account created",
        res.message || "Please verify your email and sign in."
      );
      router.replace("/(auth)/login");
    } catch (err) {
      toast.error("Registration failed", getApiErrorMessage(err));
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <SectionHeader
        title="Create Account"
        subtitle="Join A.F.E workshops and tutorials"
        onBack={() => router.back()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="rounded-2xl border border-border bg-surface p-5 gap-4">
            <View className="flex-row gap-3">
              <View className="flex-1">
                <AppInput
                  label="First Name"
                  placeholder="Aarav"
                  value={firstname}
                  onChangeText={setFirstname}
                  error={errors.firstname}
                />
              </View>
              <View className="flex-1">
                <AppInput
                  label="Last Name"
                  placeholder="Mehta"
                  value={lastname}
                  onChangeText={setLastname}
                  error={errors.lastname}
                />
              </View>
            </View>

            <AppInput
              label="Email Address"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon="mail-outline"
              error={errors.email}
            />

            <AppInput
              label="Password"
              placeholder="Create a strong password"
              helperText="8+ chars with uppercase, lowercase, number & symbol"
              value={password}
              onChangeText={setPassword}
              isPassword
              autoCapitalize="none"
              leftIcon="lock-closed-outline"
              error={errors.password}
            />

            <View className="gap-1.5">
              <Text className="text-xs font-poppins-medium text-ink-secondary tracking-wide">
                Date of Birth
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Select date of birth"
                onPress={() => setShowPicker(true)}
                className={`min-h-[48px] flex-row items-center justify-between rounded-xl border px-3.5 ${
                  errors.dob ? "border-danger bg-danger-soft/30" : "border-border bg-surface"
                }`}
              >
                <View className="flex-row items-center gap-2.5">
                  <Ionicons name="calendar-outline" size={18} color={COLORS.primary} />
                  <Text
                    className={`font-poppins-regular text-sm ${
                      dob ? "text-ink" : "text-ink-subtle"
                    }`}
                    style={dob ? { fontVariant: ["tabular-nums"] } : undefined}
                  >
                    {dob ? formatDate(dob.toISOString(), "dd MMM yyyy") : "Select date of birth"}
                  </Text>
                </View>
                <Ionicons name="chevron-down" size={16} color={COLORS.inkMuted} />
              </Pressable>
              {errors.dob ? (
                <Text className="text-xs font-poppins-regular text-danger">
                  {errors.dob}
                </Text>
              ) : null}
            </View>

            {showPicker ? (
              <DateTimePicker
                value={dob ?? maxDob}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                maximumDate={maxDob}
                onChange={(_event, picked) => {
                  setShowPicker(Platform.OS === "ios");
                  if (picked) {
                    setDob(picked);
                    setErrors((prev) => {
                      const copy = { ...prev };
                      delete copy.dob;
                      return copy;
                    });
                  }
                }}
              />
            ) : null}

            <ChipGroup
              label="Gender"
              options={GENDER_OPTIONS}
              value={gender}
              onChange={setGender}
              equalWidth
            />

            <View className="pt-1">
              <AppCheckbox
                checked={acceptedTerms}
                onChange={setAcceptedTerms}
                accessibilityLabel="Accept Terms of Service and Privacy Policy"
                label={
                  <Text className="font-poppins-regular text-xs text-ink-secondary leading-5">
                    I agree to the{" "}
                    <Link href="/(auth)/terms_agree" asChild>
                      <Text className="font-poppins-bold text-primary underline">
                        Terms of Service & Privacy Policy
                      </Text>
                    </Link>
                    .
                  </Text>
                }
              />
              {errors.terms ? (
                <Text className="mt-1 text-xs font-poppins-regular text-danger">
                  {errors.terms}
                </Text>
              ) : null}
            </View>

            <View className="pt-2">
              <AppButton
                label={isLoading ? "Creating account..." : "Create Account"}
                onPress={handleRegister}
                loading={isLoading}
                size="lg"
                fullWidth
              />
            </View>
          </View>

          <View className="mt-6 flex-row items-center justify-center gap-1.5">
            <Text className="font-poppins-regular text-sm text-ink-muted">
              Already have an account?
            </Text>
            <Link href="/(auth)/login" asChild>
              <Pressable hitSlop={8}>
                <Text className="font-poppins-bold text-sm text-primary">
                  Sign in
                </Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
