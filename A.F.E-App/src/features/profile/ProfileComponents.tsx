import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { AppInput } from "@/src/components/ui/AppInput";
import { ConfirmModal } from "@/src/components/ui/ConfirmModal";
import { RADIUS, SPACING } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";
import { tap } from "@/src/utils/haptics";

interface SettingsGroupProps {
  title: string;
  /** Adds horizontal padding for non-pressable info rows. */
  inset?: boolean;
  children: React.ReactNode;
}

/** Titled grouped list with Android-safe 1px border, clip, and subtle elevation. */
export function SettingsGroup({
  title,
  inset = false,
  children,
}: SettingsGroupProps) {
  const { colors, isDark } = useTheme();
  return (
    <View style={{ gap: SPACING.sm }}>
      <Text
        accessibilityRole="header"
        style={{
          paddingHorizontal: 4,
          fontFamily: "Poppins-SemiBold",
          fontSize: 13,
          lineHeight: 18,
          color: colors.inkSecondary,
          includeFontPadding: false,
        }}
      >
        {title}
      </Text>
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: RADIUS.lg,
          borderWidth: 1,
          borderColor: colors.border,
          overflow: "hidden",
          elevation: isDark ? 0 : 1,
          paddingHorizontal: inset ? SPACING.lg : 0,
        }}
      >
        {children}
      </View>
    </View>
  );
}

interface ActionRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  trailing?: "chevron" | "external" | "none";
  tone?: "default" | "danger";
  isFirst?: boolean;
  onPress: () => void;
}

export function ActionRow({
  icon,
  label,
  trailing = "chevron",
  tone = "default",
  isFirst = false,
  onPress,
}: ActionRowProps) {
  const { colors } = useTheme();
  const isDanger = tone === "danger";

  return (
    <Pressable
      accessibilityRole={trailing === "external" ? "link" : "button"}
      accessibilityLabel={label}
      onPress={() => {
        tap();
        onPress();
      }}
      android_ripple={{
        color: isDanger ? colors.dangerRipple : colors.ripple,
        borderless: false,
      }}
      style={{
        minHeight: 56,
        flexDirection: "row",
        alignItems: "center",
        gap: SPACING.md,
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.sm,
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
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: isDanger ? colors.dangerSoft : colors.primarySoft,
          flexShrink: 0,
        }}
      >
        <Ionicons
          name={icon}
          size={18}
          color={isDanger ? colors.danger : colors.primary}
        />
      </View>
      <Text
        style={{
          flex: 1,
          minWidth: 0,
          fontFamily: "Poppins-Medium",
          fontSize: 14,
          lineHeight: 20,
          color: isDanger ? colors.danger : colors.ink,
          includeFontPadding: false,
        }}
        numberOfLines={1}
      >
        {label}
      </Text>
      {trailing === "external" ? (
        <Ionicons name="open-outline" size={17} color={colors.inkMuted} />
      ) : trailing === "chevron" ? (
        <Ionicons name="chevron-forward" size={17} color={colors.inkMuted} />
      ) : null}
    </Pressable>
  );
}

interface InfoRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  tabular?: boolean;
  isFirst?: boolean;
}

export function InfoRow({
  icon,
  label,
  value,
  tabular = false,
  isFirst = false,
}: InfoRowProps) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: SPACING.md,
        paddingVertical: 12,
        borderTopWidth: isFirst ? 0 : 1,
        borderTopColor: colors.separator,
      }}
    >
      <View
        style={{
          height: 36,
          width: 36,
          borderRadius: RADIUS.md,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.primarySoft,
          flexShrink: 0,
        }}
      >
        <Ionicons name={icon} size={17} color={colors.primary} />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Text
          style={{
            fontFamily: "Poppins-Regular",
            fontSize: 11.5,
            lineHeight: 16,
            color: colors.inkMuted,
            includeFontPadding: false,
          }}
        >
          {label}
        </Text>
        <Text
          selectable
          style={{
            fontFamily: "Poppins-Medium",
            fontSize: 13.5,
            lineHeight: 19,
            color: colors.ink,
            includeFontPadding: false,
            ...(tabular ? { fontVariant: ["tabular-nums"] } : null),
          }}
          numberOfLines={1}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

interface DeleteAccountModalProps {
  visible: boolean;
  loading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteAccountModal({
  visible,
  loading,
  onConfirm,
  onCancel,
}: DeleteAccountModalProps) {
  const [confirmText, setConfirmText] = useState("");
  const canConfirm = confirmText.trim().toUpperCase() === "DELETE";

  return (
    <ConfirmModal
      visible={visible}
      title="Delete your account?"
      description="This permanently deletes your A.F.E profile, registered sessions, and saved financial preferences. This action cannot be undone."
      confirmLabel="Delete Account"
      cancelLabel="Keep Account"
      destructive
      loading={loading}
      confirmDisabled={!canConfirm}
      onConfirm={() => {
        if (!canConfirm) return;
        onConfirm();
      }}
      onCancel={() => {
        setConfirmText("");
        onCancel();
      }}
    >
      <AppInput
        label="Type DELETE to confirm"
        placeholder="DELETE"
        autoCapitalize="characters"
        autoCorrect={false}
        value={confirmText}
        onChangeText={setConfirmText}
        error={
          confirmText.length > 0 && !canConfirm
            ? "Please enter DELETE exactly to enable confirmation"
            : undefined
        }
      />
    </ConfirmModal>
  );
}
