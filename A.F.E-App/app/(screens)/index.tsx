import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScreenContainer } from "@/src/components/layout/ScreenContainer";
import { SectionHeader } from "@/src/components/layout/SectionHeader";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppCard } from "@/src/components/ui/AppCard";
import {
  AppInput,
  getInputSurfaceStyle,
  sharedInputBoxStyle,
} from "@/src/components/ui/AppInput";
import { ChipGroup, type ChipOption } from "@/src/components/ui/ChipGroup";
import { BREAKPOINTS, SPACING } from "@/src/config/theme";
import {
  InsuranceEditorModal,
  InvestmentEditorModal,
  mapInsuranceRows,
  mapInvestmentRows,
  PortfolioListSection,
} from "@/src/features/sessions/PortfolioEditors";
import { useAppDispatch, useAppSelector } from "@/src/hooks/use-redux";
import { useTheme } from "@/src/hooks/use-theme";
import { useUpdateUserDetailsMutation } from "@/src/store/endpoints/user.api";
import { setUser } from "@/src/store/slices/auth.slice";
import type { Gender, Insurance, Investment } from "@/src/types/user";
import {
  formatDate,
  getApiErrorMessage,
  getInitials,
} from "@/src/utils/format";
import { toast } from "@/src/utils/toast";
import { isValidHttpUrl, REGEX } from "@/src/utils/validation";

const GENDER_OPTIONS: ChipOption<Gender>[] = [
  { label: "Male", value: "Male" },
  { label: "Female", value: "Female" },
  { label: "Other", value: "Other" },
];

export default function EditProfileScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [updateUserDetails, { isLoading }] = useUpdateUserDetailsMutation();

  const [firstname, setFirstname] = useState(user?.firstname ?? "");
  const [lastname, setLastname] = useState(user?.lastname ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [dob, setDob] = useState(user?.dob ?? "");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [gender, setGender] = useState<Gender>(
    user?.gender === "Female" || user?.gender === "Other" ? user.gender : "Male"
  );
  const [occupation, setOccupation] = useState(user?.occupation ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [city, setCity] = useState(user?.city ?? "");
  const [country, setCountry] = useState(user?.country ?? "");
  const [income, setIncome] = useState(user?.income ? String(user.income) : "0");
  const [netWorth, setNetWorth] = useState(
    user?.netWorth ? String(user.netWorth) : "0"
  );
  const [aadharCard, setAadharCard] = useState(user?.aadharCard ?? "");
  const [panCard, setPanCard] = useState(user?.panCard ?? "");
  const [previewPic, setPreviewPic] = useState<string | null>(
    user?.profilePic || null
  );
  const [insurances, setInsurances] = useState<Insurance[]>(
    user?.insurances ?? []
  );
  const [investments, setInvestments] = useState<Investment[]>(
    user?.investments ?? []
  );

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

  /** Uses Android System Photo Picker — no READ_MEDIA_IMAGES permission required. */
  const pickFromLibrary = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        setPreviewPic(result.assets[0].uri);
        toast.info(
          "Local photo selected",
          "Cloud avatar upload will sync once image hosting is enabled."
        );
      }
    } catch {
      toast.error("Picker failed", "Could not open the photo picker.");
    }
  };

  const handleSave = async () => {
    if (firstname.trim().length < 2 || lastname.trim().length < 2) {
      toast.error(
        "Invalid name",
        "First and last name must be at least 2 characters."
      );
      return;
    }
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone && !REGEX.phone.test(cleanPhone)) {
      toast.error("Invalid phone", "Phone number must be 10 digits.");
      return;
    }
    const cleanAadhar = aadharCard.trim();
    if (cleanAadhar && !REGEX.aadhar.test(cleanAadhar)) {
      toast.error("Invalid Aadhar", "Leave blank or enter exactly 12 digits.");
      return;
    }
    const cleanPan = panCard.trim().toUpperCase();
    if (cleanPan && !REGEX.pan.test(cleanPan)) {
      toast.error(
        "Invalid PAN",
        "Leave blank or enter a valid 10-character PAN."
      );
      return;
    }

    try {
      const payload = {
        firstname: firstname.trim(),
        lastname: lastname.trim(),
        phone: cleanPhone,
        dob: dob || undefined,
        gender,
        occupation: occupation.trim(),
        address: address.trim(),
        city: city.trim(),
        country: country.trim(),
        income: Number.parseFloat(income || "0") || 0,
        netWorth: Number.parseFloat(netWorth || "0") || 0,
        aadharCard: cleanAadhar || null,
        panCard: cleanPan || null,
        profilePic: isValidHttpUrl(previewPic) ? previewPic! : undefined,
        insurances: insurances.map(({ type, companyName }) => ({
          type,
          companyName,
        })),
        investments: investments.map(({ investmentType, amount }) => ({
          investmentType,
          amount,
        })),
      };

      const res = await updateUserDetails(payload).unwrap();
      if (res.data) {
        dispatch(setUser(res.data));
      }
      toast.success("Profile updated", "Your changes have been saved.");
      router.back();
    } catch (err) {
      toast.error("Update failed", getApiErrorMessage(err));
    }
  };

  return (
    <ScreenContainer edges={["top"]}>
      <SectionHeader title="Edit Profile" onBack={() => router.back()} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            padding: SPACING.lg,
            paddingBottom: SPACING["3xl"],
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={{
              gap: SPACING.lg,
              width: "100%",
              maxWidth: BREAKPOINTS.maxForm,
              alignSelf: "center",
            }}
          >
          <View style={{ alignItems: "center", paddingVertical: SPACING.sm }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Change profile picture"
              onPress={pickFromLibrary}
              style={{ position: "relative" }}
            >
              {previewPic ? (
                <Image
                  source={{ uri: previewPic }}
                  style={{ width: 92, height: 92, borderRadius: 46 }}
                  contentFit="cover"
                />
              ) : (
                <View
                  style={{
                    height: 92,
                    width: 92,
                    borderRadius: 46,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: colors.primary,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Poppins-Bold",
                      fontSize: 24,
                      color: colors.onPrimary,
                      includeFontPadding: false,
                    }}
                  >
                    {getInitials(firstname, lastname)}
                  </Text>
                </View>
              )}
              <View
                style={{
                  position: "absolute",
                  bottom: 0,
                  right: 0,
                  height: 32,
                  width: 32,
                  borderRadius: 16,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 2,
                  borderColor: colors.canvas,
                  backgroundColor: colors.primary,
                }}
              >
                <Ionicons name="camera" size={14} color={colors.onPrimary} />
              </View>
            </Pressable>
            <Text
              style={{
                marginTop: SPACING.sm,
                fontFamily: "Poppins-Regular",
                fontSize: 12,
                color: colors.inkMuted,
              }}
            >
              Uses Android System Photo Picker
            </Text>
          </View>

          <AppCard style={{ gap: 14 }}>
            <Text
              style={{
                fontFamily: "Poppins-SemiBold",
                fontSize: 14,
                color: colors.ink,
              }}
            >
              Personal Information
            </Text>
            <View style={{ flexDirection: "row", gap: SPACING.md }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <AppInput
                  label="First Name"
                  value={firstname}
                  onChangeText={setFirstname}
                />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <AppInput
                  label="Last Name"
                  value={lastname}
                  onChangeText={setLastname}
                />
              </View>
            </View>
            <AppInput
              label="Email"
              value={user?.email ?? ""}
              editable={false}
              leftIcon="mail-outline"
            />
            <AppInput
              label="Phone"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              maxLength={10}
              leftIcon="call-outline"
            />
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
                onPress={() => setShowDatePicker(true)}
                style={[
                  sharedInputBoxStyle.base,
                  sharedInputBoxStyle.singleLine,
                  getInputSurfaceStyle({ palette: colors }),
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
                    color={colors.primary}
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
                    {dob ? formatDate(dob, "dd MMM yyyy") : "Select date"}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-down"
                  size={16}
                  color={colors.inkMuted}
                />
              </Pressable>
            </View>
            {showDatePicker ? (
              <DateTimePicker
                value={dob ? new Date(dob) : new Date(1995, 0, 1)}
                mode="date"
                maximumDate={new Date()}
                onChange={(_e, picked) => {
                  setShowDatePicker(Platform.OS === "ios");
                  if (picked) setDob(picked.toISOString().split("T")[0]);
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
            <AppInput
              label="Occupation"
              value={occupation}
              onChangeText={setOccupation}
              leftIcon="briefcase-outline"
            />
          </AppCard>

          <AppCard style={{ gap: 14 }}>
            <Text
              style={{
                fontFamily: "Poppins-SemiBold",
                fontSize: 14,
                color: colors.ink,
              }}
            >
              Address
            </Text>
            <AppInput
              label="Street Address"
              value={address}
              onChangeText={setAddress}
              multiline
              leftIcon="location-outline"
            />
            <View style={{ flexDirection: "row", gap: SPACING.md }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <AppInput label="City" value={city} onChangeText={setCity} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <AppInput
                  label="Country"
                  value={country}
                  onChangeText={setCountry}
                />
              </View>
            </View>
          </AppCard>

          <AppCard style={{ gap: 14 }}>
            <Text
              style={{
                fontFamily: "Poppins-SemiBold",
                fontSize: 14,
                color: colors.ink,
              }}
            >
              Financial & Optional Documents
            </Text>
            <View style={{ flexDirection: "row", gap: SPACING.md }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <AppInput
                  label="Annual Income (₹)"
                  value={income}
                  onChangeText={setIncome}
                  keyboardType="numeric"
                />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <AppInput
                  label="Net Worth (₹)"
                  value={netWorth}
                  onChangeText={setNetWorth}
                  keyboardType="numeric"
                />
              </View>
            </View>
            <AppInput
              label="Aadhar Card (Optional)"
              helperText="Encrypted on server. Leave blank if you prefer not to share."
              value={aadharCard}
              onChangeText={setAadharCard}
              keyboardType="numeric"
              maxLength={12}
              leftIcon="shield-checkmark-outline"
            />
            <AppInput
              label="PAN Card (Optional)"
              helperText="Encrypted on server. Leave blank if you prefer not to share."
              value={panCard}
              onChangeText={(t) => setPanCard(t.toUpperCase())}
              autoCapitalize="characters"
              maxLength={10}
              leftIcon="card-outline"
            />
          </AppCard>

          <PortfolioListSection
            title="Insurances"
            emptyText="No insurances added yet."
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

          <PortfolioListSection
            title="Investments"
            emptyText="No investments added yet."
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

        {/* Sticky bottom save bar */}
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
            }}
          >
            <AppButton
              label={isLoading ? "Saving changes..." : "Save Profile"}
              size="lg"
              fullWidth
              loading={isLoading}
              onPress={handleSave}
            />
          </View>
        </View>
      </KeyboardAvoidingView>

      <InsuranceEditorModal
        visible={insuranceModalOpen}
        value={draftInsurance}
        isEditing={editingInsuranceIdx !== null}
        onChange={setDraftInsurance}
        onSave={() => {
          if (
            !draftInsurance.type.trim() ||
            !draftInsurance.companyName.trim()
          ) {
            toast.error(
              "Missing fields",
              "Enter both insurance type and provider."
            );
            return;
          }
          setInsurances((prev) => {
            const next = [...prev];
            if (editingInsuranceIdx !== null) {
              next[editingInsuranceIdx] = draftInsurance;
            } else {
              next.push(draftInsurance);
            }
            return next;
          });
          setInsuranceModalOpen(false);
        }}
        onClose={() => setInsuranceModalOpen(false)}
      />

      <InvestmentEditorModal
        visible={investmentModalOpen}
        value={draftInvestment}
        isEditing={editingInvestmentIdx !== null}
        onChange={setDraftInvestment}
        onSave={() => {
          if (
            !draftInvestment.investmentType.trim() ||
            draftInvestment.amount < 0
          ) {
            toast.error(
              "Invalid entry",
              "Enter an investment type and valid amount."
            );
            return;
          }
          setInvestments((prev) => {
            const next = [...prev];
            if (editingInvestmentIdx !== null) {
              next[editingInvestmentIdx] = draftInvestment;
            } else {
              next.push(draftInvestment);
            }
            return next;
          });
          setInvestmentModalOpen(false);
        }}
        onClose={() => setInvestmentModalOpen(false)}
      />
    </ScreenContainer>
  );
}
