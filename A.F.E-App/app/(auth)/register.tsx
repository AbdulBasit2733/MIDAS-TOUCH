import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Link, router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, { ReduceMotion, ZoomIn } from "react-native-reanimated";
import { SectionHeader } from "@/src/components/layout/SectionHeader";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppCard } from "@/src/components/ui/AppCard";
import { AppCheckbox } from "@/src/components/ui/AppCheckbox";
import {
  AppInput,
  getInputSurfaceStyle,
  sharedInputBoxStyle,
} from "@/src/components/ui/AppInput";
import { ChipGroup, type ChipOption } from "@/src/components/ui/ChipGroup";
import { RADIUS, SPACING } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";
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
  const { colors } = useTheme();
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

  const maxDob = useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 13);
    return d;
  }, []);

  const passwordRules = useMemo(
    () => [
      { label: "8+ characters", met: password.length >= 8 },
      { label: "Uppercase", met: REGEX.upper.test(password) },
      { label: "Lowercase", met: REGEX.lower.test(password) },
      { label: "Number", met: REGEX.digit.test(password) },
      { label: "Symbol", met: REGEX.special.test(password) },
    ],
    [password]
  );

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
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}>
      <SectionHeader
        title="Create Account"
        subtitle="Join A.F.E workshops and tutorials"
        onBack={() => router.back()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            padding: SPACING.lg,
            paddingBottom: SPACING["3xl"] + 8,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ width: "100%", maxWidth: 480, alignSelf: "center" }}>
            <AppCard style={{ gap: SPACING.lg, padding: SPACING.xl }}>
              <View style={{ flexDirection: "row", gap: SPACING.md }}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppInput
                    label="First Name"
                    placeholder="Aarav"
                    value={firstname}
                    onChangeText={(text) => {
                      setFirstname(text);
                      if (errors.firstname) {
                        setErrors((prev) => ({ ...prev, firstname: "" }));
                      }
                    }}
                    error={errors.firstname || undefined}
                  />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppInput
                    label="Last Name"
                    placeholder="Mehta"
                    value={lastname}
                    onChangeText={(text) => {
                      setLastname(text);
                      if (errors.lastname) {
                        setErrors((prev) => ({ ...prev, lastname: "" }));
                      }
                    }}
                    error={errors.lastname || undefined}
                  />
                </View>
              </View>

              <AppInput
                label="Email Address"
                placeholder="you@example.com"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (errors.email) {
                    setErrors((prev) => ({ ...prev, email: "" }));
                  }
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                leftIcon="mail-outline"
                error={errors.email || undefined}
              />

              <View style={{ gap: SPACING.sm }}>
                <AppInput
                  label="Password"
                  placeholder="Create a strong password"
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (errors.password) {
                      setErrors((prev) => ({ ...prev, password: "" }));
                    }
                  }}
                  isPassword
                  autoCapitalize="none"
                  leftIcon="lock-closed-outline"
                  error={errors.password || undefined}
                />

                {/* Live password checklist */}
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    gap: 6,
                    paddingTop: 2,
                  }}
                >
                  {passwordRules.map((rule) => (
                    <View
                      key={rule.label}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 4,
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                        borderRadius: RADIUS.full,
                        backgroundColor: rule.met
                          ? colors.successSoft
                          : colors.surfaceMuted,
                        borderWidth: 1,
                        borderColor: rule.met
                          ? colors.successBorder
                          : colors.border,
                      }}
                    >
                      <Animated.View
                        key={rule.met ? "met" : "unmet"}
                        entering={ZoomIn.duration(160).reduceMotion(
                          ReduceMotion.System
                        )}
                      >
                        <Ionicons
                          name={rule.met ? "checkmark-circle" : "ellipse-outline"}
                          size={12}
                          color={rule.met ? colors.success : colors.inkSubtle}
                        />
                      </Animated.View>
                      <Text
                        style={{
                          fontFamily: rule.met
                            ? "Poppins-Medium"
                            : "Poppins-Regular",
                          fontSize: 10.5,
                          color: rule.met ? colors.successInk : colors.inkMuted,
                          includeFontPadding: false,
                        }}
                      >
                        {rule.label}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={{ gap: 6 }}>
                <Text
                  style={{
                    fontFamily: "Poppins-Medium",
                    fontSize: 12,
                    color: colors.inkSecondary,
                    includeFontPadding: false,
                  }}
                >
                  Date of Birth
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Select date of birth"
                  onPress={() => setShowPicker(true)}
                  style={[
                    sharedInputBoxStyle.base,
                    sharedInputBoxStyle.singleLine,
                    getInputSurfaceStyle({
                      hasError: Boolean(errors.dob),
                      palette: colors,
                    }),
                    { justifyContent: "space-between" },
                  ]}
                >
                  <View
                    style={{
                      flex: 1,
                      minWidth: 0,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={18}
                      color={errors.dob ? colors.danger : colors.primary}
                    />
                    <Text
                      style={{
                        fontFamily: "Poppins-Regular",
                        fontSize: 14,
                        color: dob ? colors.ink : colors.inkSubtle,
                        includeFontPadding: false,
                        ...(dob ? { fontVariant: ["tabular-nums"] } : null),
                      }}
                      numberOfLines={1}
                    >
                      {dob
                        ? formatDate(dob.toISOString(), "dd MMM yyyy")
                        : "Select date of birth"}
                    </Text>
                  </View>
                  <Ionicons
                    name="chevron-down"
                    size={16}
                    color={colors.inkMuted}
                  />
                </Pressable>
                {errors.dob ? (
                  <Text
                    style={{
                      fontFamily: "Poppins-Regular",
                      fontSize: 12,
                      color: colors.danger,
                    }}
                  >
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

              <View style={{ paddingTop: SPACING.xs }}>
                <AppCheckbox
                  checked={acceptedTerms}
                  onChange={(checked) => {
                    setAcceptedTerms(checked);
                    if (checked && errors.terms) {
                      setErrors((prev) => {
                        const copy = { ...prev };
                        delete copy.terms;
                        return copy;
                      });
                    }
                  }}
                  accessibilityLabel="Accept Terms of Service and Privacy Policy"
                  label={
                    <Text
                      style={{
                        fontFamily: "Poppins-Regular",
                        fontSize: 12.5,
                        lineHeight: 19,
                        color: colors.inkSecondary,
                      }}
                    >
                      I agree to the{" "}
                      <Link href="/(auth)/terms_agree" asChild>
                        <Text
                          style={{
                            fontFamily: "Poppins-SemiBold",
                            color: colors.primary,
                            textDecorationLine: "underline",
                          }}
                        >
                          Terms of Service & Privacy Policy
                        </Text>
                      </Link>
                      .
                    </Text>
                  }
                />
                {errors.terms ? (
                  <Text
                    style={{
                      marginTop: SPACING.xs,
                      fontFamily: "Poppins-Regular",
                      fontSize: 12,
                      color: colors.danger,
                    }}
                  >
                    {errors.terms}
                  </Text>
                ) : null}
              </View>

              <View style={{ paddingTop: SPACING.sm }}>
                <AppButton
                  label={isLoading ? "Creating account..." : "Create Account"}
                  onPress={handleRegister}
                  loading={isLoading}
                  size="lg"
                  fullWidth
                />
              </View>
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
                Already have an account?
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
                    Sign in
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
