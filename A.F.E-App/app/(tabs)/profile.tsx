import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React, { useState } from "react";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { ScreenContainer } from "@/src/components/layout/ScreenContainer";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppCard } from "@/src/components/ui/AppCard";
import { Badge } from "@/src/components/ui/Badge";
import { ConfirmModal } from "@/src/components/ui/ConfirmModal";
import { ENV } from "@/src/config/env";
import { COLORS } from "@/src/config/theme";
import {
  DeleteAccountModal,
  InfoRow,
} from "@/src/features/profile/ProfileComponents";
import { useAppDispatch, useAppSelector } from "@/src/hooks/use-redux";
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
  const dispatch = useAppDispatch();
  const { user: authUser } = useAppSelector((state) => state.auth);
  const { data: userRes, isFetching, refetch } = useGetUserDetailsQuery();
  const { data: regRes } = useGetRegisteredSessionsQuery();
  const [deleteMyAccount, { isLoading: isDeleting }] = useDeleteMyAccountMutation();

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
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 36, gap: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={() => {
              void refetch();
            }}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        <View className="flex-row items-center justify-between">
          <Text className="font-poppins-bold text-2xl text-ink tracking-tight">
            Profile
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            onPress={() => router.push("/(screens)")}
            className="flex-row items-center gap-1.5 rounded-xl border border-indigo-border bg-primary-soft px-3.5 py-2"
          >
            <Ionicons name="create-outline" size={16} color={COLORS.primary} />
            <Text className="font-poppins-bold text-xs text-primary">Edit</Text>
          </Pressable>
        </View>

        {/* Identity Card */}
        <AppCard>
          <View className="flex-row items-center gap-4">
            {profile?.profilePic ? (
              <Image
                source={{ uri: profile.profilePic }}
                style={{ width: 64, height: 64, borderRadius: 32 }}
                contentFit="cover"
              />
            ) : (
              <View className="h-16 w-16 items-center justify-center rounded-full bg-primary">
                <Text className="font-poppins-bold text-xl text-white">
                  {getInitials(profile?.firstname, profile?.lastname)}
                </Text>
              </View>
            )}

            <View className="flex-1">
              <Text className="font-poppins-bold text-lg text-ink" numberOfLines={1}>
                {profile?.firstname} {profile?.lastname}
              </Text>
              <Text className="font-poppins-regular text-xs text-ink-muted" numberOfLines={1}>
                {profile?.email}
              </Text>
              <View className="mt-1.5">
                <Badge
                  label={profile?.isVerified ? "Verified Account" : "Unverified"}
                  tone={profile?.isVerified ? "success" : "warning"}
                  dot
                />
              </View>
            </View>
          </View>

          <View className="mt-4 flex-row border-t border-border pt-4">
            <View className="flex-1 items-center border-r border-border">
              <Text
                className="font-poppins-bold text-lg text-ink"
                style={{ fontVariant: ["tabular-nums"] }}
              >
                {bookedCount}
              </Text>
              <Text className="font-poppins-regular text-[11px] text-ink-muted">
                Bookings
              </Text>
            </View>
            <View className="flex-1 items-center border-r border-border">
              <Text
                className="font-poppins-bold text-lg text-ink"
                style={{ fontVariant: ["tabular-nums"] }}
              >
                {insuranceCount}
              </Text>
              <Text className="font-poppins-regular text-[11px] text-ink-muted">
                Insurances
              </Text>
            </View>
            <View className="flex-1 items-center">
              <Text
                className="font-poppins-bold text-lg text-ink"
                style={{ fontVariant: ["tabular-nums"] }}
              >
                {investmentCount}
              </Text>
              <Text className="font-poppins-regular text-[11px] text-ink-muted">
                Investments
              </Text>
            </View>
          </View>
        </AppCard>

        {/* Personal Details */}
        <AppCard>
          <Text className="mb-1 font-poppins-bold text-sm text-ink">
            Personal Details
          </Text>
          <InfoRow icon="call-outline" label="Phone" value={profile?.phone || "Not provided"} tabular />
          <InfoRow
            icon="calendar-outline"
            label="Date of Birth"
            value={profile?.dob ? formatDate(profile.dob, "dd MMM yyyy") : "Not provided"}
            tabular
          />
          <InfoRow icon="person-outline" label="Gender" value={profile?.gender || "Not provided"} />
          <InfoRow icon="briefcase-outline" label="Occupation" value={profile?.occupation || "Not provided"} />
          <InfoRow
            icon="location-outline"
            label="Location"
            value={
              [profile?.city, profile?.country].filter(Boolean).join(", ") || "Not provided"
            }
          />
        </AppCard>

        {/* Financial Summary & Masked Optional IDs */}
        <AppCard>
          <Text className="mb-1 font-poppins-bold text-sm text-ink">
            Financial Profile
          </Text>
          <InfoRow
            icon="cash-outline"
            label="Annual Income"
            value={profile?.income ? formatExactCurrency(profile.income) : "Not provided"}
            tabular
          />
          <InfoRow
            icon="wallet-outline"
            label="Net Worth"
            value={profile?.netWorth ? formatExactCurrency(profile.netWorth) : "Not provided"}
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
        </AppCard>

        {/* Legal & Support (Play Store Compliance) */}
        <AppCard padded={false} className="overflow-hidden">
          <Pressable
            accessibilityRole="button"
            onPress={() => openLegalLink(ENV.PRIVACY_URL)}
            className="flex-row items-center justify-between border-b border-border px-4 py-3.5"
          >
            <View className="flex-row items-center gap-3">
              <Ionicons name="shield-outline" size={19} color={COLORS.primary} />
              <Text className="font-poppins-medium text-sm text-ink">
                Privacy Policy
              </Text>
            </View>
            <Ionicons name="open-outline" size={16} color={COLORS.inkMuted} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => openLegalLink(ENV.TERMS_URL)}
            className="flex-row items-center justify-between border-b border-border px-4 py-3.5"
          >
            <View className="flex-row items-center gap-3">
              <Ionicons name="document-text-outline" size={19} color={COLORS.primary} />
              <Text className="font-poppins-medium text-sm text-ink">
                Terms of Service
              </Text>
            </View>
            <Ionicons name="open-outline" size={16} color={COLORS.inkMuted} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(auth)/terms_agree")}
            className="flex-row items-center justify-between px-4 py-3.5"
          >
            <View className="flex-row items-center gap-3">
              <Ionicons name="information-circle-outline" size={19} color={COLORS.primary} />
              <Text className="font-poppins-medium text-sm text-ink">
                About A.F.E & Data Rights
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={COLORS.inkMuted} />
          </Pressable>
        </AppCard>

        {/* Account Actions */}
        <View className="gap-3 pt-1">
          <AppButton
            label="Sign Out"
            variant="outline"
            leftIcon={<Ionicons name="log-out-outline" size={18} color={COLORS.ink} />}
            onPress={() => setShowLogoutModal(true)}
            fullWidth
          />
          <AppButton
            label="Delete Account"
            variant="danger"
            leftIcon={<Ionicons name="trash-outline" size={18} color="#FFFFFF" />}
            onPress={() => setShowDeleteModal(true)}
            fullWidth
          />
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
