import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppInput } from "@/src/components/ui/AppInput";
import { COLORS } from "@/src/config/theme";
import type { Insurance, Investment } from "@/src/types/user";

interface InsuranceModalProps {
  visible: boolean;
  value: Insurance;
  isEditing: boolean;
  onChange: (next: Insurance) => void;
  onSave: () => void;
  onClose: () => void;
}

export function InsuranceEditorModal({
  visible,
  value,
  isEditing,
  onChange,
  onSave,
  onClose,
}: InsuranceModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        onPress={onClose}
        className="flex-1 items-center justify-center bg-slate-950/50 px-5"
      >
        <Pressable
          onPress={() => {}}
          className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5"
        >
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="font-poppins-bold text-base text-ink">
              {isEditing ? "Edit Insurance" : "Add Insurance"}
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={20} color={COLORS.inkMuted} />
            </Pressable>
          </View>

          <View className="gap-3.5">
            <AppInput
              label="Insurance Type"
              placeholder="e.g. Term Life, Health"
              value={value.type}
              onChangeText={(type) => onChange({ ...value, type })}
              leftIcon="shield-checkmark-outline"
            />
            <AppInput
              label="Provider / Company"
              placeholder="e.g. LIC, HDFC Ergo"
              value={value.companyName}
              onChangeText={(companyName) => onChange({ ...value, companyName })}
              leftIcon="business-outline"
            />
          </View>

          <View className="mt-5 flex-row gap-3">
            <View className="flex-1">
              <AppButton label="Cancel" variant="outline" onPress={onClose} />
            </View>
            <View className="flex-1">
              <AppButton label={isEditing ? "Update" : "Add"} onPress={onSave} />
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

interface InvestmentModalProps {
  visible: boolean;
  value: Investment;
  isEditing: boolean;
  onChange: (next: Investment) => void;
  onSave: () => void;
  onClose: () => void;
}

export function InvestmentEditorModal({
  visible,
  value,
  isEditing,
  onChange,
  onSave,
  onClose,
}: InvestmentModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        onPress={onClose}
        className="flex-1 items-center justify-center bg-slate-950/50 px-5"
      >
        <Pressable
          onPress={() => {}}
          className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5"
        >
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="font-poppins-bold text-base text-ink">
              {isEditing ? "Edit Investment" : "Add Investment"}
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={20} color={COLORS.inkMuted} />
            </Pressable>
          </View>

          <View className="gap-3.5">
            <AppInput
              label="Investment Type"
              placeholder="e.g. Mutual Funds, PPF, FD"
              value={value.investmentType}
              onChangeText={(investmentType) =>
                onChange({ ...value, investmentType })
              }
              leftIcon="trending-up-outline"
            />
            <AppInput
              label="Amount (₹)"
              placeholder="e.g. 50000"
              keyboardType="numeric"
              value={value.amount ? String(value.amount) : ""}
              onChangeText={(text) =>
                onChange({
                  ...value,
                  amount: Number.parseFloat(text.replace(/[^0-9.]/g, "")) || 0,
                })
              }
              leftIcon="wallet-outline"
            />
          </View>

          <View className="mt-5 flex-row gap-3">
            <View className="flex-1">
              <AppButton label="Cancel" variant="outline" onPress={onClose} />
            </View>
            <View className="flex-1">
              <AppButton label={isEditing ? "Update" : "Add"} onPress={onSave} />
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
