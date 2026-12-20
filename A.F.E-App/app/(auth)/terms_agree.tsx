import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SectionHeader } from "@/src/components/layout/SectionHeader";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppCard } from "@/src/components/ui/AppCard";
import { APP_BRAND, COLORS } from "@/src/config/theme";
import { ENV } from "@/src/config/env";
import { toast } from "@/src/utils/toast";

async function openExternal(url: string) {
  try {
    await WebBrowser.openBrowserAsync(url);
  } catch {
    toast.error("Unable to open link", "Please try again later.");
  }
}

export default function TermsAndPrivacyScreen() {
  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <SectionHeader
        title="Terms & Privacy"
        subtitle={APP_BRAND.fullName}
        onBack={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <AppCard>
          <Text className="font-poppins-bold text-base text-ink">
            About {APP_BRAND.shortName}
          </Text>
          <Text className="mt-2 font-poppins-regular text-sm text-ink-secondary leading-6">
            {APP_BRAND.fullName} ({APP_BRAND.shortName}) provides financial literacy workshops, tutorials, and session registration services. Content inside this app is for educational purposes only and does not constitute personalized investment or tax advice.
          </Text>
        </AppCard>

        <AppCard>
          <Text className="font-poppins-bold text-base text-ink">
            Data Minimization & Privacy
          </Text>
          <Text className="mt-2 font-poppins-regular text-sm text-ink-secondary leading-6">
            We collect only the account and workshop details you choose to provide (such as name, email, phone number, and optional financial profile details). Your contacts are never accessed or uploaded. Optional identity numbers (Aadhar / PAN) are encrypted at rest and never required to browse sessions or tutorials.
          </Text>
        </AppCard>

        <AppCard>
          <Text className="font-poppins-bold text-base text-ink">
            Your Rights & Account Deletion
          </Text>
          <Text className="mt-2 font-poppins-regular text-sm text-ink-secondary leading-6">
            You may permanently delete your account and associated personal data at any time from Profile → Delete Account inside the app, or using our web deletion request page below.
          </Text>
        </AppCard>

        <View className="gap-3 pt-1">
          <AppButton
            label="View Full Privacy Policy"
            variant="secondary"
            leftIcon={<Ionicons name="shield-checkmark-outline" size={18} color={COLORS.primary} />}
            onPress={() => openExternal(ENV.PRIVACY_URL)}
            fullWidth
          />
          <AppButton
            label="View Terms of Service"
            variant="outline"
            leftIcon={<Ionicons name="document-text-outline" size={18} color={COLORS.ink} />}
            onPress={() => openExternal(ENV.TERMS_URL)}
            fullWidth
          />
          <AppButton
            label="Web Account Deletion Page"
            variant="outline"
            leftIcon={<Ionicons name="trash-outline" size={18} color={COLORS.danger} />}
            onPress={() => openExternal(ENV.WEB_DELETE_ACCOUNT_URL)}
            fullWidth
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
