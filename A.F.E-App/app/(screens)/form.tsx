import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";
import { ScreenContainer } from "@/src/components/layout/ScreenContainer";
import { SectionHeader } from "@/src/components/layout/SectionHeader";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppCard } from "@/src/components/ui/AppCard";
import { AppInput } from "@/src/components/ui/AppInput";
import { Badge } from "@/src/components/ui/Badge";
import { BREAKPOINTS, RADIUS, SPACING } from "@/src/config/theme";
import {
  InsuranceEditorModal,
  InvestmentEditorModal,
  mapInsuranceRows,
  mapInvestmentRows,
  PortfolioListSection,
} from "@/src/features/sessions/PortfolioEditors";
import { useTheme } from "@/src/hooks/use-theme";
import { useLazyGetCouponByCodeQuery } from "@/src/store/endpoints/coupon.api";
import {
  useGetRegisteredSessionsQuery,
  useGetSessionByIdQuery,
  useRegisterSessionMutation,
} from "@/src/store/endpoints/session.api";
import { useGetUserDetailsQuery } from "@/src/store/endpoints/user.api";
import type { Insurance, Investment } from "@/src/types/user";
import {
  extractSessionId,
  formatCurrency,
  formatDateTime,
  formatExactCurrency,
  getApiErrorMessage,
  parsePrice,
} from "@/src/utils/format";
import { toast } from "@/src/utils/toast";
import { success as hapticSuccess, tap } from "@/src/utils/haptics";
import { REGEX } from "@/src/utils/validation";

export default function SessionRegistrationFormScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const sessionId = Array.isArray(id) ? id[0] : (id ?? "");

  const { data: sessionRes, isFetching: loadingSession } =
    useGetSessionByIdQuery(sessionId, { skip: !sessionId });
  const { data: userRes } = useGetUserDetailsQuery();
  const { data: regRes } = useGetRegisteredSessionsQuery();
  const [fetchCoupon, { isFetching: checkingCoupon }] =
    useLazyGetCouponByCodeQuery();
  const [registerSession, { isLoading: isSubmitting }] =
    useRegisterSessionMutation();

  const session = sessionRes?.data ?? null;
  const userDetails = userRes?.data ?? null;

  const existingRegistration = useMemo(() => {
    const list = regRes?.data ?? [];
    return list.find((reg) => extractSessionId(reg) === sessionId) ?? null;
  }, [regRes, sessionId]);

  const isReschedule = Boolean(existingRegistration);

  const [selectedDateOverride, setSelectedDate] = useState<string | null>(null);
  const [phoneOverride, setPhone] = useState<string | null>(null);
  const [incomeOverride, setIncome] = useState<string | null>(null);
  const [netWorthOverride, setNetWorth] = useState<string | null>(null);
  const [aadharOverride, setAadharCard] = useState<string | null>(null);
  const [panOverride, setPanCard] = useState<string | null>(null);
  const [insurancesOverride, setInsurancesOverride] = useState<
    Insurance[] | null
  >(null);
  const [investmentsOverride, setInvestmentsOverride] = useState<
    Investment[] | null
  >(null);

  const selectedDate =
    selectedDateOverride ??
    existingRegistration?.selectedDate ??
    session?.dateTimes?.[0] ??
    "";
  const phone = phoneOverride ?? userDetails?.phone ?? "";
  const income =
    incomeOverride ??
    (userDetails?.income != null ? String(userDetails.income) : "0");
  const netWorth =
    netWorthOverride ??
    (userDetails?.netWorth != null ? String(userDetails.netWorth) : "0");
  const aadharCard = aadharOverride ?? userDetails?.aadharCard ?? "";
  const panCard = panOverride ?? userDetails?.panCard ?? "";
  const insurances = useMemo(
    () => insurancesOverride ?? userDetails?.insurances ?? [],
    [insurancesOverride, userDetails?.insurances]
  );
  const investments = useMemo(
    () => investmentsOverride ?? userDetails?.investments ?? [],
    [investmentsOverride, userDetails?.investments]
  );

  const setInsurances = (updater: (prev: Insurance[]) => Insurance[]) => {
    setInsurancesOverride((prev) =>
      updater(prev ?? userDetails?.insurances ?? [])
    );
  };
  const setInvestments = (updater: (prev: Investment[]) => Investment[]) => {
    setInvestmentsOverride((prev) =>
      updater(prev ?? userDetails?.investments ?? [])
    );
  };

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    _id: string;
    code: string;
    discount: number;
  } | null>(null);

  const [insuranceModalOpen, setInsuranceModalOpen] = useState(false);
  const [editingInsuranceIdx, setEditingInsuranceIdx] = useState<number | null>(
    null
  );
  const [draftInsurance, setDraftInsurance] = useState<Insurance>({
    type: "",
    companyName: "",
  });

  const [investmentModalOpen, setInvestmentModalOpen] = useState(false);
  const [editingInvestmentIdx, setEditingInvestmentIdx] = useState<
    number | null
  >(null);
  const [draftInvestment, setDraftInvestment] = useState<Investment>({
    investmentType: "",
    amount: 0,
  });

  const basePrice = useMemo(() => parsePrice(session?.price), [session?.price]);
  const finalPrice = useMemo(() => {
    if (!appliedCoupon || basePrice <= 0) return basePrice;
    return Number(
      (basePrice - (basePrice * appliedCoupon.discount) / 100).toFixed(2)
    );
  }, [appliedCoupon, basePrice]);

  const isSameDate =
    isReschedule &&
    Boolean(selectedDate) &&
    selectedDate === existingRegistration?.selectedDate;

  const handleApplyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (code.length < 3) {
      toast.info("Enter coupon code", "Code must be at least 3 characters.");
      return;
    }
    try {
      const res = await fetchCoupon(code).unwrap();
      const coupon = res.data;
      if (!coupon || !coupon.isActive) {
        setAppliedCoupon(null);
        toast.error("Inactive coupon", "This coupon is no longer active.");
        return;
      }
      if (new Date(coupon.expiryDate) < new Date()) {
        setAppliedCoupon(null);
        toast.error("Expired coupon", "This coupon has expired.");
        return;
      }
      setAppliedCoupon({
        _id: coupon._id,
        code: coupon.code,
        discount: coupon.discount,
      });
      toast.success("Coupon applied", `${coupon.discount}% discount applied.`);
      hapticSuccess();
    } catch (err) {
      setAppliedCoupon(null);
      toast.error(
        "Invalid coupon",
        getApiErrorMessage(err, "Coupon code not found.")
      );
    }
  };

  const handleSaveInsurance = () => {
    if (!draftInsurance.type.trim() || !draftInsurance.companyName.trim()) {
      toast.error("Missing fields", "Enter both insurance type and provider.");
      return;
    }
    setInsurances((prev) => {
      const next = [...prev];
      if (editingInsuranceIdx !== null) {
        next[editingInsuranceIdx] = {
          type: draftInsurance.type.trim(),
          companyName: draftInsurance.companyName.trim(),
        };
      } else {
        next.push({
          type: draftInsurance.type.trim(),
          companyName: draftInsurance.companyName.trim(),
        });
      }
      return next;
    });
    setInsuranceModalOpen(false);
  };

  const handleSaveInvestment = () => {
    if (!draftInvestment.investmentType.trim() || draftInvestment.amount < 0) {
      toast.error("Invalid entry", "Enter an investment type and valid amount.");
      return;
    }
    setInvestments((prev) => {
      const next = [...prev];
      if (editingInvestmentIdx !== null) {
        next[editingInvestmentIdx] = {
          investmentType: draftInvestment.investmentType.trim(),
          amount: draftInvestment.amount,
        };
      } else {
        next.push({
          investmentType: draftInvestment.investmentType.trim(),
          amount: draftInvestment.amount,
        });
      }
      return next;
    });
    setInvestmentModalOpen(false);
  };

  const handleSubmit = async () => {
    const cleanPhone = phone.replace(/\D/g, "");
    const cleanAadhar = aadharCard.trim();
    const cleanPan = panCard.trim().toUpperCase();
    const numericIncome = Number.parseFloat(income || "0");
    const numericNetWorth = Number.parseFloat(netWorth || "0");

    if (!selectedDate) {
      toast.error(
        "Select a slot",
        "Please choose one of the available session dates."
      );
      return;
    }
    if (!REGEX.phone.test(cleanPhone)) {
      toast.error("Invalid phone", "Enter a valid 10-digit phone number.");
      return;
    }
    if (Number.isNaN(numericIncome) || numericIncome < 0) {
      toast.error("Invalid income", "Annual income must be 0 or greater.");
      return;
    }
    if (Number.isNaN(numericNetWorth) || numericNetWorth < 0) {
      toast.error("Invalid net worth", "Net worth must be 0 or greater.");
      return;
    }
    if (cleanAadhar && !REGEX.aadhar.test(cleanAadhar)) {
      toast.error("Invalid Aadhar", "Leave blank or enter exactly 12 digits.");
      return;
    }
    if (cleanPan && !REGEX.pan.test(cleanPan)) {
      toast.error(
        "Invalid PAN",
        "Leave blank or enter a valid 10-character PAN."
      );
      return;
    }

    try {
      const res = await registerSession({
        sessionId,
        formData: {
          phone: cleanPhone,
          income: numericIncome,
          netWorth: numericNetWorth,
          aadharCard: cleanAadhar || null,
          panCard: cleanPan || null,
          insurances: insurances.map(({ type, companyName }) => ({
            type,
            companyName,
          })),
          investments: investments.map(({ investmentType, amount }) => ({
            investmentType,
            amount,
          })),
          selectedDate,
          couponId: appliedCoupon?._id ?? null,
          originalPrice: basePrice,
          discountedPrice: finalPrice,
        },
      }).unwrap();

      toast.success(
        isReschedule ? "Slot rescheduled" : "Registration confirmed",
        res.message || "Your booking has been saved."
      );
      router.replace("/(tabs)/registered");
    } catch (err) {
      toast.error("Registration failed", getApiErrorMessage(err));
    }
  };

  if (loadingSession && !session) {
    return (
      <ScreenContainer>
        <SectionHeader
          title="Session Registration"
          onBack={() => router.back()}
        />
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ActivityIndicator size="large" color={colors.primary} />
          <Text
            style={{
              marginTop: SPACING.md,
              fontFamily: "Poppins-Regular",
              fontSize: 13.5,
              color: colors.inkMuted,
            }}
          >
            Loading workshop details...
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={["top"]}>
      <SectionHeader
        title={isReschedule ? "Reschedule Slot" : "Session Registration"}
        subtitle={session?.title}
        onBack={() => router.back()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            paddingBottom: SPACING["3xl"],
            width: "100%",
            maxWidth: BREAKPOINTS.maxForm,
            alignSelf: "center",
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {session?.thumbnail ? (
            <Image
              source={{ uri: session.thumbnail }}
              style={{
                width: "100%",
                aspectRatio: 16 / 9,
                backgroundColor: colors.border,
              }}
              contentFit="cover"
            />
          ) : null}

          <View
            style={{
              paddingHorizontal: SPACING.lg,
              paddingTop: SPACING.lg,
              gap: SPACING.lg,
            }}
          >
            {/* Session Summary */}
            <AppCard>
              <View
                style={{
                  flexDirection: "row",
                  gap: SPACING.sm,
                  marginBottom: SPACING.sm,
                }}
              >
                <Badge
                  label={session?.sessionType === "DDFPL" ? "DDFPL" : "Standard"}
                  tone={session?.sessionType === "DDFPL" ? "warning" : "indigo"}
                />
                {session?.mode ? (
                  <Badge
                    label={session.mode}
                    tone={session.mode === "Online" ? "info" : "neutral"}
                  />
                ) : null}
              </View>
              <Text
                style={{
                  fontFamily: "Poppins-Bold",
                  fontSize: 18,
                  lineHeight: 24,
                  color: colors.ink,
                }}
              >
                {session?.title}
              </Text>
              <Text
                style={{
                  marginTop: 6,
                  fontFamily: "Poppins-Regular",
                  fontSize: 13,
                  lineHeight: 20,
                  color: colors.inkMuted,
                }}
              >
                {session?.description}
              </Text>

              {session?.sessionType === "DDFPL" ? (
                <View
                  style={{
                    marginTop: SPACING.md,
                    flexDirection: "row",
                    alignItems: "flex-start",
                    gap: SPACING.sm,
                    borderRadius: RADIUS.md,
                    borderCurve: "continuous",
                    borderWidth: 1,
                    borderColor: colors.warningBorder,
                    backgroundColor: colors.warningSoft,
                    padding: SPACING.md,
                  }}
                >
                  <Ionicons
                    name="information-circle-outline"
                    size={18}
                    color={colors.warningInk}
                  />
                  <Text
                    style={{
                      flex: 1,
                      fontFamily: "Poppins-Regular",
                      fontSize: 12,
                      lineHeight: 17,
                      color: colors.warningInk,
                    }}
                  >
                    DDFPL eligibility requires completing a prior Standard
                    (NORMAL) workshop with Paid status.
                  </Text>
                </View>
              ) : null}
            </AppCard>

            {/* Date Slots */}
            <AppCard>
              <Text
                style={{
                  marginBottom: SPACING.sm,
                  fontFamily: "Poppins-SemiBold",
                  fontSize: 14,
                  color: colors.ink,
                }}
              >
                Select Date & Time
              </Text>
              <View>
                {(session?.dateTimes ?? []).map((slot, idx) => {
                  const selected = selectedDate === slot;
                  return (
                    <Pressable
                      key={slot}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      onPress={() => {
                        tap();
                        setSelectedDate(slot);
                      }}
                      android_ripple={{ color: colors.ripple, borderless: false }}
                      style={{
                        minHeight: 48,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: SPACING.sm,
                        paddingVertical: 12,
                        paddingHorizontal: 10,
                        marginHorizontal: -10,
                        borderRadius: RADIUS.md - 2,
                        borderCurve: "continuous",
                        borderTopWidth:
                          idx === 0 || selected ? 0 : 1,
                        borderTopColor: colors.separator,
                        backgroundColor: selected
                          ? colors.primarySoft
                          : "transparent",
                      }}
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
                          name={
                            selected ? "radio-button-on" : "radio-button-off"
                          }
                          size={19}
                          color={selected ? colors.primary : colors.inkSubtle}
                        />
                        <Text
                          style={{
                            flex: 1,
                            minWidth: 0,
                            fontFamily: selected
                              ? "Poppins-SemiBold"
                              : "Poppins-Medium",
                            fontSize: 12.5,
                            color: selected
                              ? colors.primary
                              : colors.inkSecondary,
                            fontVariant: ["tabular-nums"],
                          }}
                          numberOfLines={1}
                        >
                          {formatDateTime(slot)}
                        </Text>
                      </View>
                      {existingRegistration?.selectedDate === slot ? (
                        <Badge label="Current" tone="info" size="sm" />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </AppCard>

            {/* Coupon (only for new registrations on paid workshops) */}
            {!isReschedule && basePrice > 0 ? (
              <AppCard>
                <Text
                  style={{
                    marginBottom: 10,
                    fontFamily: "Poppins-SemiBold",
                    fontSize: 14,
                    color: colors.ink,
                  }}
                >
                  Promo Code
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <AppInput
                      placeholder="Enter coupon code"
                      autoCapitalize="characters"
                      value={couponCode}
                      onChangeText={setCouponCode}
                      leftIcon="pricetag-outline"
                    />
                  </View>
                  <AppButton
                    label="Apply"
                    size="md"
                    variant="secondary"
                    loading={checkingCoupon}
                    onPress={handleApplyCoupon}
                  />
                </View>
                {appliedCoupon ? (
                  <Animated.View
                    entering={FadeInDown.duration(200).reduceMotion(
                      ReduceMotion.System
                    )}
                    style={{
                      marginTop: 10,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      borderRadius: RADIUS.md,
                      borderCurve: "continuous",
                      backgroundColor: colors.successSoft,
                      borderWidth: 1,
                      borderColor: colors.successBorder,
                      paddingHorizontal: SPACING.md,
                      paddingVertical: SPACING.sm,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: "Poppins-Medium",
                        fontSize: 12,
                        color: colors.successInk,
                      }}
                    >
                      {appliedCoupon.code} applied ({appliedCoupon.discount}%
                      off)
                    </Text>
                    <Pressable
                      onPress={() => {
                        tap();
                        setAppliedCoupon(null);
                      }}
                      hitSlop={8}
                    >
                      <Ionicons
                        name="close-circle"
                        size={18}
                        color={colors.successInk}
                      />
                    </Pressable>
                  </Animated.View>
                ) : null}
              </AppCard>
            ) : null}

            {/* Attendee Info */}
            <AppCard style={{ gap: SPACING.lg }}>
              <Text
                style={{
                  fontFamily: "Poppins-SemiBold",
                  fontSize: 14,
                  color: colors.ink,
                }}
              >
                Participant Details
              </Text>
              <AppInput
                label="Phone Number *"
                placeholder="10-digit mobile number"
                keyboardType="phone-pad"
                maxLength={10}
                value={phone}
                onChangeText={setPhone}
                leftIcon="call-outline"
              />
              <View style={{ flexDirection: "row", gap: SPACING.md }}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppInput
                    label="Annual Income (â‚¹)"
                    placeholder="0"
                    keyboardType="numeric"
                    value={income}
                    onChangeText={setIncome}
                  />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppInput
                    label="Net Worth (â‚¹)"
                    placeholder="0"
                    keyboardType="numeric"
                    value={netWorth}
                    onChangeText={setNetWorth}
                  />
                </View>
              </View>
              <AppInput
                label="Aadhar Card (Optional)"
                helperText="Encrypted at rest. Not required to register."
                placeholder="12-digit number"
                keyboardType="numeric"
                maxLength={12}
                value={aadharCard}
                onChangeText={setAadharCard}
                leftIcon="shield-checkmark-outline"
              />
              <AppInput
                label="PAN Card (Optional)"
                helperText="Encrypted at rest. Not required to register."
                placeholder="ABCDE1234F"
                autoCapitalize="characters"
                maxLength={10}
                value={panCard}
                onChangeText={(text) => setPanCard(text.toUpperCase())}
                leftIcon="card-outline"
              />
            </AppCard>

            {/* Insurances */}
            <PortfolioListSection
              title="Insurances"
              emptyText="Optional â€” add existing policies for tailored workshop guidance."
              removeTitle="Remove insurance?"
              rows={mapInsuranceRows(insurances)}
              onAdd={() => {
                setDraftInsurance({ type: "", companyName: "" });
                setEditingInsuranceIdx(null);
                setInsuranceModalOpen(true);
              }}
              onEdit={(idx) => {
                setDraftInsurance(insurances[idx]);
                setEditingInsuranceIdx(idx);
                setInsuranceModalOpen(true);
              }}
              onRemove={(idx) =>
                setInsurances((prev) => prev.filter((_, i) => i !== idx))
              }
            />

            {/* Investments */}
            <PortfolioListSection
              title="Investments"
              emptyText="Optional â€” add current investments to personalize your session."
              removeTitle="Remove investment?"
              rows={mapInvestmentRows(investments)}
              onAdd={() => {
                setDraftInvestment({ investmentType: "", amount: 0 });
                setEditingInvestmentIdx(null);
                setInvestmentModalOpen(true);
              }}
              onEdit={(idx) => {
                setDraftInvestment(investments[idx]);
                setEditingInvestmentIdx(idx);
                setInvestmentModalOpen(true);
              }}
              onRemove={(idx) =>
                setInvestments((prev) => prev.filter((_, i) => i !== idx))
              }
            />
          </View>
        </ScrollView>

        {/* Sticky bottom checkout bar */}
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: colors.border,
            backgroundColor: colors.surface,
            paddingTop: SPACING.md,
            paddingBottom: Math.max(insets.bottom, SPACING.md),
            paddingHorizontal: SPACING.lg,
          }}
        >
          <View
            style={{
              width: "100%",
              maxWidth: BREAKPOINTS.maxForm,
              alignSelf: "center",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: SPACING.lg,
            }}
          >
            <View style={{ minWidth: 0 }}>
              <Text
                style={{
                  fontFamily: "Poppins-Regular",
                  fontSize: 11,
                  color: colors.inkMuted,
                  includeFontPadding: false,
                }}
              >
                {isReschedule ? "Reschedule Fee" : "Total Fee"}
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "baseline",
                  gap: 6,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Poppins-Bold",
                    fontSize: 20,
                    color: colors.primary,
                    fontVariant: ["tabular-nums"],
                    includeFontPadding: false,
                  }}
                >
                  {formatCurrency(finalPrice)}
                </Text>
                {appliedCoupon && basePrice > 0 ? (
                  <Text
                    style={{
                      fontFamily: "Poppins-Regular",
                      fontSize: 12,
                      color: colors.inkSubtle,
                      textDecorationLine: "line-through",
                      fontVariant: ["tabular-nums"],
                      includeFontPadding: false,
                    }}
                  >
                    {formatExactCurrency(basePrice)}
                  </Text>
                ) : null}
              </View>
            </View>

            <View style={{ flex: 1, maxWidth: 240 }}>
              <AppButton
                label={
                  isSameDate
                    ? "Already Booked"
                    : isReschedule
                      ? "Confirm Reschedule"
                      : "Confirm Booking"
                }
                size="md"
                fullWidth
                loading={isSubmitting}
                disabled={isSameDate}
                onPress={handleSubmit}
              />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>

      <InsuranceEditorModal
        visible={insuranceModalOpen}
        value={draftInsurance}
        isEditing={editingInsuranceIdx !== null}
        onChange={setDraftInsurance}
        onSave={handleSaveInsurance}
        onClose={() => setInsuranceModalOpen(false)}
      />

      <InvestmentEditorModal
        visible={investmentModalOpen}
        value={draftInvestment}
        isEditing={editingInvestmentIdx !== null}
        onChange={setDraftInvestment}
        onSave={handleSaveInvestment}
        onClose={() => setInvestmentModalOpen(false)}
      />
    </ScreenContainer>
  );
}
