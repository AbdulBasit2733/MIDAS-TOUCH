import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SectionHeader } from "@/src/components/layout/SectionHeader";
import { AppCard } from "@/src/components/ui/AppCard";
import { ENV } from "@/src/config/env";
import { APP_BRAND, RADIUS, SPACING } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";
import { toast } from "@/src/utils/toast";

async function openExternal(url: string) {
  try {
    await WebBrowser.openBrowserAsync(url);
  } catch {
    toast.error("Unable to open link", "Please try again later.");
  }
}

interface LegalLinkRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  url: string;
  destructive?: boolean;
  isFirst?: boolean;
}

function LegalLinkRow({
  icon,
  title,
  subtitle,
  url,
  destructive = false,
  isFirst = false,
}: LegalLinkRowProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={title}
      onPress={() => openExternal(url)}
      android_ripple={{ color: destructive ? colors.dangerRipple : colors.ripple, borderless: false }}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: SPACING.md,
        paddingHorizontal: SPACING.lg,
        paddingVertical: 14,
        borderTopWidth: isFirst ? 0 : 1,
        borderTopColor: colors.separator,
        backgroundColor: "transparent",
      }}
    >
      <View
        style={{
          height: 36,
          width: 36,
          borderRadius: RADIUS.md,
          borderCurve: "continuous",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: destructive ? colors.dangerSoft : colors.primarySoft,
        }}
      >
        <Ionicons
          name={icon}
          size={18}
          color={destructive ? colors.danger : colors.primary}
        />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={{
            fontFamily: "Poppins-Medium",
            fontSize: 13.5,
            color: destructive ? colors.danger : colors.ink,
          }}
        >
          {title}
        </Text>
        <Text
          style={{
            fontFamily: "Poppins-Regular",
            fontSize: 11.5,
            color: colors.inkMuted,
          }}
          numberOfLines={1}
        >
          {subtitle}
        </Text>
      </View>
      <Ionicons name="open-outline" size={16} color={colors.inkMuted} />
    </Pressable>
  );
}

export default function TermsAndPrivacyScreen() {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}>
      <SectionHeader
        title="Terms & Privacy"
        subtitle={APP_BRAND.fullName}
        onBack={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={{
          padding: SPACING.lg,
          paddingBottom: SPACING["3xl"] + 8,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            gap: SPACING.lg,
            width: "100%",
            maxWidth: 680,
            alignSelf: "center",
          }}
        >
        <AppCard>
          <Text
            style={{
              fontFamily: "Poppins-SemiBold",
              fontSize: 15,
              color: colors.ink,
            }}
          >
            About {APP_BRAND.shortName}
          </Text>
          <Text
            style={{
              marginTop: SPACING.sm,
              fontFamily: "Poppins-Regular",
              fontSize: 13.5,
              lineHeight: 21,
              color: colors.inkSecondary,
            }}
          >
            {APP_BRAND.fullName} ({APP_BRAND.shortName}) provides financial
            literacy workshops, tutorials, and session registration services.
            Content inside this app is for educational purposes only and does
            not constitute personalized investment or tax advice.
          </Text>
        </AppCard>

        <AppCard>
          <Text
            style={{
              fontFamily: "Poppins-SemiBold",
              fontSize: 15,
              color: colors.ink,
            }}
          >
            Data Minimization & Privacy
          </Text>
          <Text
            style={{
              marginTop: SPACING.sm,
              fontFamily: "Poppins-Regular",
              fontSize: 13.5,
              lineHeight: 21,
              color: colors.inkSecondary,
            }}
          >
            We collect only the account and workshop details you choose to
            provide (such as name, email, phone number, and optional financial
            profile details). Your contacts are never accessed or uploaded.
            Optional identity numbers (Aadhar / PAN) are encrypted at rest and
            never required to browse sessions or tutorials.
          </Text>
        </AppCard>

        <AppCard>
          <Text
            style={{
              fontFamily: "Poppins-SemiBold",
              fontSize: 15,
              color: colors.ink,
            }}
          >
            Your Rights & Account Deletion
          </Text>
          <Text
            style={{
              marginTop: SPACING.sm,
              fontFamily: "Poppins-Regular",
              fontSize: 13.5,
              lineHeight: 21,
              color: colors.inkSecondary,
            }}
          >
            You may permanently delete your account and associated personal data
            at any time from Profile → Delete Account inside the app, or using
            our web deletion request page below.
          </Text>
        </AppCard>

        <View style={{ gap: SPACING.sm }}>
          <Text
            style={{
              paddingHorizontal: 4,
              fontFamily: "Poppins-Medium",
              fontSize: 11.5,
              letterSpacing: 0.4,
              textTransform: "uppercase",
              color: colors.inkMuted,
            }}
          >
            Official Documents
          </Text>
          <AppCard padded={false} style={{ overflow: "hidden" }}>
            <LegalLinkRow
              isFirst
              icon="shield-checkmark-outline"
              title="Privacy Policy"
              subtitle="Read how your data is collected and protected"
              url={ENV.PRIVACY_URL}
            />
            <LegalLinkRow
              icon="document-text-outline"
              title="Terms of Service"
              subtitle="Platform usage terms and educational disclaimers"
              url={ENV.TERMS_URL}
            />
            <LegalLinkRow
              icon="trash-outline"
              title="Web Account Deletion Request"
              subtitle="Submit an account deletion request online"
              url={ENV.WEB_DELETE_ACCOUNT_URL}
              destructive
            />
          </AppCard>
        </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
