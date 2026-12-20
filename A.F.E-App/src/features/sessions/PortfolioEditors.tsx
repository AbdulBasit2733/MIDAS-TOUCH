import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppCard } from "@/src/components/ui/AppCard";
import { AppInput } from "@/src/components/ui/AppInput";
import { ConfirmModal } from "@/src/components/ui/ConfirmModal";
import { RADIUS, SPACING } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";
import type { Insurance, Investment } from "@/src/types/user";
import { formatExactCurrency } from "@/src/utils/format";

interface PortfolioRow {
  key: string;
  title: string;
  subtitle: string;
  accentSubtitle?: boolean;
}

interface PortfolioListSectionProps {
  title: string;
  emptyText: string;
  removeTitle: string;
  rows: PortfolioRow[];
  onAdd: () => void;
  onEdit: (index: number) => void;
  onRemove: (index: number) => void;
}

export function PortfolioListSection({
  title,
  emptyText,
  removeTitle,
  rows,
  onAdd,
  onEdit,
  onRemove,
}: PortfolioListSectionProps) {
  const { colors } = useTheme();
  const [pendingDeleteIdx, setPendingDeleteIdx] = useState<number | null>(null);

  return (
    <AppCard>
      <View
        style={{
          marginBottom: 12,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <Text
          style={{
            flex: 1,
            minWidth: 0,
            fontFamily: "Poppins-SemiBold",
            fontSize: 14,
            color: colors.ink,
          }}
          numberOfLines={1}
        >
          {title} ({rows.length})
        </Text>
        <AppButton
          label="Add"
          size="sm"
          variant="secondary"
          leftIcon={<Ionicons name="add" size={16} color={colors.primary} />}
          onPress={onAdd}
        />
      </View>

      {rows.length === 0 ? (
        <Text
          style={{
            fontFamily: "Poppins-Regular",
            fontSize: 12.5,
            lineHeight: 18,
            color: colors.inkMuted,
          }}
        >
          {emptyText}
        </Text>
      ) : (
        <View>
          {rows.map((row, idx) => (
            <View
              key={row.key}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingVertical: SPACING.md,
                borderTopWidth: idx === 0 ? 0 : 1,
                borderTopColor: colors.separator,
                gap: SPACING.sm,
              }}
            >
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text
                  style={{
                    fontFamily: "Poppins-SemiBold",
                    fontSize: 13,
                    color: colors.ink,
                  }}
                  numberOfLines={1}
                >
                  {row.title}
                </Text>
                <Text
                  style={{
                    marginTop: 2,
                    fontFamily: row.accentSubtitle ? "Poppins-Medium" : "Poppins-Regular",
                    fontSize: 12,
                    color: row.accentSubtitle ? colors.primary : colors.inkMuted,
                    ...(row.accentSubtitle ? { fontVariant: ["tabular-nums"] } : null),
                  }}
                  numberOfLines={1}
                >
                  {row.subtitle}
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 0 }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${row.title}`}
                  onPress={() => onEdit(idx)}
                  android_ripple={{ color: colors.ripple, borderless: false }}
                  style={{
                    height: 36,
                    width: 36,
                    borderRadius: RADIUS.sm,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="create-outline" size={18} color={colors.primary} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${row.title}`}
                  onPress={() => setPendingDeleteIdx(idx)}
                  android_ripple={{ color: colors.dangerRipple, borderless: false }}
                  style={{
                    height: 36,
                    width: 36,
                    borderRadius: RADIUS.sm,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      )}

      <ConfirmModal
        visible={pendingDeleteIdx !== null}
        title={removeTitle}
        description="This entry will be removed from your form. You can add it back anytime."
        confirmLabel="Remove"
        cancelLabel="Keep"
        destructive
        onConfirm={() => {
          if (pendingDeleteIdx !== null) onRemove(pendingDeleteIdx);
          setPendingDeleteIdx(null);
        }}
        onCancel={() => setPendingDeleteIdx(null)}
      />
    </AppCard>
  );
}

export function mapInsuranceRows(items: Insurance[]): PortfolioRow[] {
  return items.map((item, idx) => ({
    key: `${item.type}-${idx}`,
    title: item.type,
    subtitle: item.companyName,
  }));
}

export function mapInvestmentRows(items: Investment[]): PortfolioRow[] {
  return items.map((item, idx) => ({
    key: `${item.investmentType}-${idx}`,
    title: item.investmentType,
    subtitle: formatExactCurrency(item.amount),
    accentSubtitle: true,
  }));
}

function BottomSheetFrame({
  visible,
  title,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { colors, raised } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <Pressable
          onPress={onClose}
          style={{
            flex: 1,
            justifyContent: "flex-end",
            backgroundColor: colors.scrim,
          }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              backgroundColor: colors.elevated,
              borderTopLeftRadius: RADIUS.sheet,
              borderTopRightRadius: RADIUS.sheet,
              borderCurve: "continuous",
              ...raised,
              paddingHorizontal: SPACING.xl,
              paddingTop: SPACING.md,
              paddingBottom: Math.max(insets.bottom, SPACING.lg) + SPACING.md,
            }}
          >
            <View
              style={{
                height: 4,
                width: 40,
                borderRadius: RADIUS.full,
                alignSelf: "center",
                backgroundColor: colors.borderStrong,
                marginBottom: SPACING.lg,
              }}
            />

            <View
              style={{
                marginBottom: 16,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text
                style={{
                  fontFamily: "Poppins-SemiBold",
                  fontSize: 18,
                  color: colors.ink,
                }}
              >
                {title}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Close ${title}`}
                onPress={onClose}
                android_ripple={{ color: colors.ripple, borderless: false }}
                style={{
                  height: 36,
                  width: 36,
                  borderRadius: RADIUS.full,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: colors.surfaceMuted,
                }}
              >
                <Ionicons name="close" size={18} color={colors.inkSecondary} />
              </Pressable>
            </View>

            {children}
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function InsuranceEditorModal({
  visible,
  value,
  isEditing,
  onChange,
  onSave,
  onClose,
}: {
  visible: boolean;
  value: Insurance;
  isEditing: boolean;
  onChange: (next: Insurance) => void;
  onSave: () => void;
  onClose: () => void;
}) {
  return (
    <BottomSheetFrame
      visible={visible}
      title={isEditing ? "Edit Insurance" : "Add Insurance"}
      onClose={onClose}
    >
      <View style={{ gap: 16 }}>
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

      <View style={{ marginTop: 24, flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppButton label="Cancel" variant="outline" onPress={onClose} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppButton label={isEditing ? "Update" : "Add"} onPress={onSave} />
        </View>
      </View>
    </BottomSheetFrame>
  );
}

export function InvestmentEditorModal({
  visible,
  value,
  isEditing,
  onChange,
  onSave,
  onClose,
}: {
  visible: boolean;
  value: Investment;
  isEditing: boolean;
  onChange: (next: Investment) => void;
  onSave: () => void;
  onClose: () => void;
}) {
  return (
    <BottomSheetFrame
      visible={visible}
      title={isEditing ? "Edit Investment" : "Add Investment"}
      onClose={onClose}
    >
      <View style={{ gap: 16 }}>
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

      <View style={{ marginTop: 24, flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppButton label="Cancel" variant="outline" onPress={onClose} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppButton label={isEditing ? "Update" : "Add"} onPress={onSave} />
        </View>
      </View>
    </BottomSheetFrame>
  );
}
