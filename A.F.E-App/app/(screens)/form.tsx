import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { ScreenContainer } from "@/src/components/layout/ScreenContainer";
import { SectionHeader } from "@/src/components/layout/SectionHeader";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppCard } from "@/src/components/ui/AppCard";
import { AppInput } from "@/src/components/ui/AppInput";
import { Badge } from "@/src/components/ui/Badge";
import { COLORS } from "@/src/config/theme";
import {
  InsuranceEditorModal,
  InvestmentEditorModal,
} from "@/src/features/sessions/PortfolioEditors";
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
import { REGEX } from "@/src/utils/validation";

export default function SessionRegistrationFormScreen() {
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
  const [insurancesOverride, setInsurancesOverride] = useState<Insurance[] | null>(null);
  const [investmentsOverride, setInvestmentsOverride] = useState<Investment[] | null>(null);

  const selectedDate =
    selectedDateOverride ??
    existingRegistration?.selectedDate ??
    session?.dateTimes?.[0] ??
    "";
  const phone = phoneOverride ?? userDetails?.phone ?? "";
  const income =
    incomeOverride ?? (userDetails?.income != null ? String(userDetails.income) : "0");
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
    setInsurancesOverride((prev) => updater(prev ?? userDetails?.insurances ?? []));
  };
  const setInvestments = (updater: (prev: Investment[]) => Investment[]) => {
    setInvestmentsOverride((prev) => updater(prev ?? userDetails?.investments ?? []));
  };

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    _id: string;
    code: string;
    discount: number;
  } | null>(null);

  const [insuranceModalOpen, setInsuranceModalOpen] = useState(false);
  const [editingInsuranceIdx, setEditingInsuranceIdx] = useState<number | null>(null);
  const [draftInsurance, setDraftInsurance] = useState<Insurance>({
    type: "",
    companyName: "",
  });

  const [investmentModalOpen, setInvestmentModalOpen] = useState(false);
  const [editingInvestmentIdx, setEditingInvestmentIdx] = useState<number | null>(null);
  const [draftInvestment, setDraftInvestment] = useState<Investment>({
    investmentType: "",
    amount: 0,
  });

  const basePrice = useMemo(() => parsePrice(session?.price), [session?.price]);
  const finalPrice = useMemo(() => {
    if (!appliedCoupon || basePrice <= 0) return basePrice;
    return Number((basePrice - (basePrice * appliedCoupon.discount) / 100).toFixed(2));
  }, [appliedCoupon, basePrice]);

  const isSameDate =
    isReschedule && Boolean(selectedDate) && selectedDate === existingRegistration?.selectedDate;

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
    } catch (err) {
      setAppliedCoupon(null);
      toast.error("Invalid coupon", getApiErrorMessage(err, "Coupon code not found."));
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
      toast.error("Select a slot", "Please choose one of the available session dates.");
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
      toast.error("Invalid PAN", "Leave blank or enter a valid 10-character PAN.");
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
          insurances: insurances.map(({ type, companyName }) => ({ type, companyName })),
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
        <SectionHeader title="Session Registration" onBack={() => router.back()} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text className="mt-3 font-poppins-regular text-sm text-ink-muted">
            Loading workshop details...
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <SectionHeader
        title={isReschedule ? "Reschedule Slot" : "Session Registration"}
        subtitle={session?.title}
        onBack={() => router.back()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {session?.thumbnail ? (
            <Image
              source={{ uri: session.thumbnail }}
              style={{ width: "100%", height: 185 }}
              contentFit="cover"
            />
          ) : null}

          <View className="px-5 pt-4 gap-4">
            {/* Session Summary */}
            <AppCard>
              <View className="flex-row gap-2 mb-2">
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
              <Text className="font-poppins-bold text-lg text-ink">
                {session?.title}
              </Text>
              <Text className="mt-1 font-poppins-regular text-xs text-ink-muted leading-5">
                {session?.description}
              </Text>

              {session?.sessionType === "DDFPL" ? (
                <View className="mt-3 flex-row items-start gap-2 rounded-xl border border-warning-border bg-warning-soft p-3">
                  <Ionicons name="information-circle-outline" size={18} color={COLORS.warningInk} />
                  <Text className="flex-1 font-poppins-regular text-xs text-warning-ink leading-4">
                    DDFPL eligibility requires completing a prior Standard (NORMAL) workshop with Paid status.
                  </Text>
                </View>
              ) : null}

              <View className="mt-3.5 flex-row items-center justify-between border-t border-border pt-3">
                <Text className="font-poppins-medium text-xs text-ink-muted">
                  Registration Fee
                </Text>
                <View className="items-end">
                  {appliedCoupon && basePrice > 0 ? (
                    <Text
                      className="font-poppins-regular text-xs text-ink-subtle line-through"
                      style={{ fontVariant: ["tabular-nums"] }}
                    >
                      {formatExactCurrency(basePrice)}
                    </Text>
                  ) : null}
                  <Text
                    className="font-poppins-bold text-xl text-primary"
                    style={{ fontVariant: ["tabular-nums"] }}
                  >
                    {formatCurrency(finalPrice)}
                  </Text>
                </View>
              </View>
            </AppCard>

            {/* Date Slots */}
            <AppCard>
              <Text className="mb-3 font-poppins-bold text-sm text-ink">
                Select Date & Time
              </Text>
              <View className="gap-2.5">
                {(session?.dateTimes ?? []).map((slot) => {
                  const selected = selectedDate === slot;
                  return (
                    <Pressable
                      key={slot}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      onPress={() => setSelectedDate(slot)}
                      className={`flex-row items-center justify-between rounded-xl border px-3.5 py-3 ${
                        selected
                          ? "border-primary bg-primary-soft"
                          : "border-border bg-surface"
                      }`}
                    >
                      <View className="flex-row items-center gap-2.5">
                        <Ionicons
                          name={selected ? "radio-button-on" : "radio-button-off"}
                          size={18}
                          color={selected ? COLORS.primary : COLORS.inkSubtle}
                        />
                        <Text
                          className={`font-poppins-medium text-xs ${
                            selected ? "text-primary" : "text-ink-secondary"
                          }`}
                          style={{ fontVariant: ["tabular-nums"] }}
                        >
                          {formatDateTime(slot)}
                        </Text>
                      </View>
                      {existingRegistration?.selectedDate === slot ? (
                        <Badge label="Current" tone="info" />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </AppCard>

            {/* Coupon (only for new registrations on paid workshops) */}
            {!isReschedule && basePrice > 0 ? (
              <AppCard>
                <Text className="mb-2.5 font-poppins-bold text-sm text-ink">
                  Promo Code
                </Text>
                <View className="flex-row items-start gap-2.5">
                  <View className="flex-1">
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
                    variant="secondary"
                    loading={checkingCoupon}
                    onPress={handleApplyCoupon}
                  />
                </View>
                {appliedCoupon ? (
                  <View className="mt-2.5 flex-row items-center justify-between rounded-xl bg-success-soft border border-success-border px-3 py-2">
                    <Text className="font-poppins-medium text-xs text-success-ink">
                      {appliedCoupon.code} applied ({appliedCoupon.discount}% off)
                    </Text>
                    <Pressable onPress={() => setAppliedCoupon(null)} hitSlop={8}>
                      <Ionicons name="close-circle" size={18} color={COLORS.successInk} />
                    </Pressable>
                  </View>
                ) : null}
              </AppCard>
            ) : null}

            {/* Attendee Info */}
            <AppCard className="gap-3.5">
              <Text className="font-poppins-bold text-sm text-ink">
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
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <AppInput
                    label="Annual Income (₹)"
                    placeholder="0"
                    keyboardType="numeric"
                    value={income}
                    onChangeText={setIncome}
                  />
                </View>
                <View className="flex-1">
                  <AppInput
                    label="Net Worth (₹)"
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
            <AppCard>
              <View className="mb-3 flex-row items-center justify-between">
                <Text className="font-poppins-bold text-sm text-ink">
                  Insurances ({insurances.length})
                </Text>
                <AppButton
                  label="Add"
                  size="sm"
                  variant="secondary"
                  leftIcon={<Ionicons name="add" size={16} color={COLORS.primary} />}
                  onPress={() => {
                    setDraftInsurance({ type: "", companyName: "" });
                    setEditingInsuranceIdx(null);
                    setInsuranceModalOpen(true);
                  }}
                />
              </View>
              {insurances.length === 0 ? (
                <Text className="font-poppins-regular text-xs text-ink-muted">
                  Optional — add existing policies for tailored workshop guidance.
                </Text>
              ) : (
                <View className="gap-2">
                  {insurances.map((item, idx) => (
                    <View
                      key={`${item.type}-${idx}`}
                      className="flex-row items-center justify-between rounded-xl border border-border bg-canvas px-3.5 py-2.5"
                    >
                      <View className="flex-1 pr-2">
                        <Text className="font-poppins-bold text-xs text-ink">
                          {item.type}
                        </Text>
                        <Text className="font-poppins-regular text-xs text-ink-muted">
                          {item.companyName}
                        </Text>
                      </View>
                      <View className="flex-row gap-2">
                        <Pressable
                          onPress={() => {
                            setDraftInsurance(item);
                            setEditingInsuranceIdx(idx);
                            setInsuranceModalOpen(true);
                          }}
                          hitSlop={6}
                        >
                          <Ionicons name="create-outline" size={18} color={COLORS.primary} />
                        </Pressable>
                        <Pressable
                          onPress={() =>
                            Alert.alert("Remove insurance?", "Delete this entry?", [
                              { text: "Cancel", style: "cancel" },
                              {
                                text: "Remove",
                                style: "destructive",
                                onPress: () =>
                                  setInsurances((prev) => prev.filter((_, i) => i !== idx)),
                              },
                            ])
                          }
                          hitSlop={6}
                        >
                          <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                        </Pressable>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </AppCard>

            {/* Investments */}
            <AppCard>
              <View className="mb-3 flex-row items-center justify-between">
                <Text className="font-poppins-bold text-sm text-ink">
                  Investments ({investments.length})
                </Text>
                <AppButton
                  label="Add"
                  size="sm"
                  variant="secondary"
                  leftIcon={<Ionicons name="add" size={16} color={COLORS.primary} />}
                  onPress={() => {
                    setDraftInvestment({ investmentType: "", amount: 0 });
                    setEditingInvestmentIdx(null);
                    setInvestmentModalOpen(true);
                  }}
                />
              </View>
              {investments.length === 0 ? (
                <Text className="font-poppins-regular text-xs text-ink-muted">
                  Optional — add current investments to personalize your session.
                </Text>
              ) : (
                <View className="gap-2">
                  {investments.map((item, idx) => (
                    <View
                      key={`${item.investmentType}-${idx}`}
                      className="flex-row items-center justify-between rounded-xl border border-border bg-canvas px-3.5 py-2.5"
                    >
                      <View className="flex-1 pr-2">
                        <Text className="font-poppins-bold text-xs text-ink">
                          {item.investmentType}
                        </Text>
                        <Text
                          className="font-poppins-medium text-xs text-primary"
                          style={{ fontVariant: ["tabular-nums"] }}
                        >
                          {formatExactCurrency(item.amount)}
                        </Text>
                      </View>
                      <View className="flex-row gap-2">
                        <Pressable
                          onPress={() => {
                            setDraftInvestment(item);
                            setEditingInvestmentIdx(idx);
                            setInvestmentModalOpen(true);
                          }}
                          hitSlop={6}
                        >
                          <Ionicons name="create-outline" size={18} color={COLORS.primary} />
                        </Pressable>
                        <Pressable
                          onPress={() =>
                            Alert.alert("Remove investment?", "Delete this entry?", [
                              { text: "Cancel", style: "cancel" },
                              {
                                text: "Remove",
                                style: "destructive",
                                onPress: () =>
                                  setInvestments((prev) => prev.filter((_, i) => i !== idx)),
                              },
                            ])
                          }
                          hitSlop={6}
                        >
                          <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                        </Pressable>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </AppCard>

            <View className="pt-1">
              <AppButton
                label={
                  isSameDate
                    ? "Already Booked for This Slot"
                    : isReschedule
                      ? "Confirm Reschedule"
                      : "Complete Registration"
                }
                size="lg"
                fullWidth
                loading={isSubmitting}
                disabled={isSameDate}
                onPress={handleSubmit}
              />
            </View>
          </View>
        </ScrollView>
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
