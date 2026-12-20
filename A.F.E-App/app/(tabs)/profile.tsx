import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React, { useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { ScreenContainer } from "@/src/components/layout/ScreenContainer";
import { AppCard } from "@/src/components/ui/AppCard";
import { Badge } from "@/src/components/ui/Badge";
import { ConfirmModal } from "@/src/components/ui/ConfirmModal";
import { ENV } from "@/src/config/env";
import { BREAKPOINTS, RADIUS, SPACING } from "@/src/config/theme";
import {
  DeleteAccountModal,
  InfoRow,
  ActionRow,
  SettingsGroup,
} from "@/src/features/profile/ProfileComponents";
import { useAppDispatch, useAppSelector } from "@/src/hooks/use-redux";
import { useTheme } from "@/src/hooks/use-theme";
import { apiSlice } from "@/src/store/api";
import { useDeleteMyAccountMutation } from "@/src/store/endpoints/auth.api";
import { useGetRegisteredSessionsQuery } from "@/src/store/endpoints/session.api";
import { useGetUserDetailsQuery } from "@/src/store/endpoints/user.api";
import { logoutState } from "@/src/store/slices/auth.slice";
import {
  formatDate,
  formatExactCurrency,
  getApiErrorMessage,
  getInitials,
  maskAadhar,
  maskPan,
} from "@/src/utils/format";
import { toast } from "@/src/utils/toast";
import { clearToken } from "@/src/utils/token";

export default function ProfileScreen() {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const { user: authUser } = useAppSelector((state) => state.auth);
  const { data: userRes, isFetching, refetch } = useGetUserDetailsQuery();
  const { data: regRes } = useGetRegisteredSessionsQuery();
  const [deleteMyAccount, { isLoading: isDeleting }] =
    useDeleteMyAccountMutation();

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const profile = userRes?.data ?? authUser;
  const bookedCount = regRes?.data?.length ?? 0;
  const insuranceCount = profile?.insurances?.length ?? 0;
  const investmentCount = profile?.investments?.length ?? 0;

  const openLegalLink = async (url: string) => {
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch {
      toast.error("Unable to open link", "Please try again later.");
    }
  };

  const performLocalLogout = async () => {
    await clearToken();
    dispatch(logoutState());
    dispatch(apiSlice.util.resetApiState());
    router.replace("/(auth)/login");
  };

  const handleDeleteAccount = async () => {
    try {
      const res = await deleteMyAccount().unwrap();
      setShowDeleteModal(false);
      toast.success(
        "Account deleted",
        res.message || "Your account and data have been removed."
      );
      await performLocalLogout();
    } catch (err) {
      toast.error("Deletion failed", getApiErrorMessage(err));
    }
  };

  return (
    <ScreenContainer edges={[]}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: SPACING.lg,
          paddingTop: SPACING.lg,
          paddingBottom: SPACING["3xl"],
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={() => {
              void refetch();
            }}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        <View
          style={{
            gap: SPACING.lg,
            width: "100%",
            maxWidth: BREAKPOINTS.maxForm,
            alignSelf: "center",
          }}
        >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text
            style={{
              fontFamily: "Poppins-Bold",
              fontSize: 22,
              lineHeight: 28,
              letterSpacing: -0.3,
              color: colors.ink,
              includeFontPadding: false,
            }}
          >
            Profile
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            onPress={() => router.push("/(screens)")}
            android_ripple={{ color: colors.ripple, borderless: false }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingHorizontal: 14,
              minHeight: 38,
              borderRadius: RADIUS.md,
              borderWidth: 1,
              borderColor: colors.primaryBorder,
              backgroundColor: colors.primarySoft,
            }}
          >
            <Ionicons name="create-outline" size={16} color={colors.primary} />
            <Text
              style={{
                fontFamily: "Poppins-SemiBold",
                fontSize: 12,
                color: colors.primary,
                includeFontPadding: false,
              }}
            >
              Edit
            </Text>
          </Pressable>
        </View>

        {/* Identity Card */}
        <AppCard>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: SPACING.lg,
            }}
          >
            {profile?.profilePic ? (
              <Image
                source={{ uri: profile.profilePic }}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 32,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
                contentFit="cover"
              />
            ) : (
              <View
                style={{
                  height: 64,
                  width: 64,
                  borderRadius: 32,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: colors.primary,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Poppins-Bold",
                    fontSize: 20,
                    color: colors.onPrimary,
                    includeFontPadding: false,
                  }}
                >
                  {getInitials(profile?.firstname, profile?.lastname)}
                </Text>
              </View>
            )}

            <View style={{ flex: 1, minWidth: 0 }}>
              <Text
                style={{
                  fontFamily: "Poppins-SemiBold",
                  fontSize: 17,
                  lineHeight: 22,
                  color: colors.ink,
                }}
                numberOfLines={1}
              >
                {profile?.firstname} {profile?.lastname}
              </Text>
              <Text
                style={{
                  fontFamily: "Poppins-Regular",
                  fontSize: 12,
                  color: colors.inkMuted,
                }}
                numberOfLines={1}
              >
                {profile?.email}
              </Text>
              <View style={{ marginTop: 6, flexDirection: "row" }}>
                <Badge
                  label={profile?.isVerified ? "Verified Account" : "Unverified"}
                  tone={profile?.isVerified ? "success" : "warning"}
                />
              </View>
            </View>
          </View>

          <View
            style={{
              marginTop: SPACING.lg,
              flexDirection: "row",
              borderTopWidth: 1,
              borderTopColor: colors.separator,
              paddingTop: SPACING.lg,
            }}
          >
            {[
              { label: "Bookings", value: bookedCount },
              { label: "Insurances", value: insuranceCount },
              { label: "Investments", value: investmentCount },
            ].map((stat, idx) => (
              <View
                key={stat.label}
                style={{
                  flex: 1,
                  minWidth: 0,
                  alignItems: "center",
                  paddingHorizontal: 4,
                  borderRightWidth: idx < 2 ? 1 : 0,
                  borderRightColor: colors.separator,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Poppins-Bold",
                    fontSize: 18,
                    lineHeight: 22,
                    color: colors.ink,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {stat.value}
                </Text>
                <Text
                  style={{
                    fontFamily: "Poppins-Regular",
                    fontSize: 11,
                    color: colors.inkMuted,
                  }}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {stat.label}
                </Text>
              </View>
            ))}
          </View>
        </AppCard>

        <SettingsGroup title="Personal Details" inset>
          <InfoRow
            isFirst
            icon="call-outline"
            label="Phone"
            value={profile?.phone || "Not provided"}
            tabular
          />
          <InfoRow
            icon="calendar-outline"
            label="Date of Birth"
            value={
              profile?.dob
                ? formatDate(profile.dob, "dd MMM yyyy")
                : "Not provided"
            }
            tabular
          />
          <InfoRow
            icon="person-outline"
            label="Gender"
            value={profile?.gender || "Not provided"}
          />
          <InfoRow
            icon="briefcase-outline"
            label="Occupation"
            value={profile?.occupation || "Not provided"}
          />
          <InfoRow
            icon="location-outline"
            label="Location"
            value={
              [profile?.city, profile?.country].filter(Boolean).join(", ") ||
              "Not provided"
            }
          />
        </SettingsGroup>

        <SettingsGroup title="Financial Profile" inset>
          <InfoRow
            isFirst
            icon="cash-outline"
            label="Annual Income"
            value={
              profile?.income
                ? formatExactCurrency(profile.income)
                : "Not provided"
            }
            tabular
          />
          <InfoRow
            icon="wallet-outline"
            label="Net Worth"
            value={
              profile?.netWorth
                ? formatExactCurrency(profile.netWorth)
                : "Not provided"
            }
            tabular
          />
          <InfoRow
            icon="shield-checkmark-outline"
            label="Aadhar (optional, masked)"
            value={maskAadhar(profile?.aadharCard)}
            tabular
          />
          <InfoRow
            icon="card-outline"
            label="PAN (optional, masked)"
            value={maskPan(profile?.panCard)}
            tabular
          />
        </SettingsGroup>

        <SettingsGroup title="Legal & Support">
          <ActionRow
            isFirst
            icon="shield-outline"
            label="Privacy Policy"
            trailing="external"
            onPress={() => openLegalLink(ENV.PRIVACY_URL)}
          />
          <ActionRow
            icon="document-text-outline"
            label="Terms of Service"
            trailing="external"
            onPress={() => openLegalLink(ENV.TERMS_URL)}
          />
          <ActionRow
            icon="information-circle-outline"
            label="About A.F.E & Data Rights"
            trailing="chevron"
            onPress={() => router.push("/(auth)/terms_agree")}
          />
        </SettingsGroup>

        <SettingsGroup title="Account">
          <ActionRow
            isFirst
            icon="log-out-outline"
            label="Sign Out"
            trailing="chevron"
            onPress={() => setShowLogoutModal(true)}
          />
          <ActionRow
            icon="trash-outline"
            label="Delete Account"
            trailing="none"
            tone="danger"
            onPress={() => setShowDeleteModal(true)}
          />
        </SettingsGroup>
        </View>
      </ScrollView>

      <ConfirmModal
        visible={showLogoutModal}
        title="Sign out?"
        description="You will need to sign in again with your email and password to access your workshops."
        confirmLabel="Sign Out"
        cancelLabel="Cancel"
        onConfirm={async () => {
          setShowLogoutModal(false);
          await performLocalLogout();
        }}
        onCancel={() => setShowLogoutModal(false)}
      />

      <DeleteAccountModal
        visible={showDeleteModal}
        loading={isDeleting}
        onConfirm={handleDeleteAccount}
        onCancel={() => setShowDeleteModal(false)}
      />
    </ScreenContainer>
  );
}
