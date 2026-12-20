import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Text, View } from "react-native";
import { AppInput } from "@/src/components/ui/AppInput";
import { ConfirmModal } from "@/src/components/ui/ConfirmModal";
import { COLORS } from "@/src/config/theme";

interface InfoRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  tabular?: boolean;
}

export function InfoRow({ icon, label, value, tabular = false }: InfoRowProps) {
  return (
    <View className="flex-row items-center gap-3 py-3 border-b border-border last:border-b-0">
      <View className="h-9 w-9 items-center justify-center rounded-xl bg-primary-soft">
        <Ionicons name={icon} size={17} color={COLORS.primary} />
      </View>
      <View className="flex-1">
        <Text className="font-poppins-regular text-[11px] text-ink-muted">
          {label}
        </Text>
        <Text
          className="font-poppins-medium text-sm text-ink"
          style={tabular ? { fontVariant: ["tabular-nums"] } : undefined}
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

/**
 * Google Play mandatory in-app account deletion confirmation.
 * Requires typing DELETE to prevent accidental permanent erasure.
 */
export function DeleteAccountModal({
  visible,
  loading,
  onConfirm,
  onCancel,
}: DeleteAccountModalProps) {
  const [confirmText, setConfirmText] = useState("");
  const canConfirm = confirmText.trim().toUpperCase() === "DELETE";

  const handleClose = () => {
    setConfirmText("");
    onCancel();
  };

  const handleConfirm = () => {
    if (!canConfirm) return;
    onConfirm();
  };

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
      onConfirm={handleConfirm}
      onCancel={handleClose}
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
