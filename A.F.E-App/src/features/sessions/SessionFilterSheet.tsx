import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppButton } from "@/src/components/ui/AppButton";
import { ChipGroup, type ChipOption } from "@/src/components/ui/ChipGroup";
import { RADIUS, SPACING } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";
import type { SessionMode, SessionType } from "@/src/types/session";

const TYPE_OPTIONS: ChipOption<"ALL" | SessionType>[] = [
  { label: "All Types", value: "ALL" },
  { label: "Standard", value: "NORMAL" },
  { label: "DDFPL", value: "DDFPL" },
];

const MODE_OPTIONS: ChipOption<"ALL" | SessionMode>[] = [
  { label: "All Modes", value: "ALL" },
  { label: "Online", value: "Online" },
  { label: "Offline", value: "Offline" },
];

interface SessionFilterSheetProps {
  visible: boolean;
  sessionType: "ALL" | SessionType;
  mode: "ALL" | SessionMode;
  onChangeType: (value: "ALL" | SessionType) => void;
  onChangeMode: (value: "ALL" | SessionMode) => void;
  onReset: () => void;
  onClose: () => void;
}

export function SessionFilterSheet({
  visible,
  sessionType,
  mode,
  onChangeType,
  onChangeMode,
  onReset,
  onClose,
}: SessionFilterSheetProps) {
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
              marginBottom: 20,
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
              Filter Sessions
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close filters"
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

          <View style={{ gap: SPACING.xl }}>
            <ChipGroup
              label="Session Type"
              options={TYPE_OPTIONS}
              value={sessionType}
              onChange={onChangeType}
              equalWidth
            />
            <ChipGroup
              label="Delivery Mode"
              options={MODE_OPTIONS}
              value={mode}
              onChange={onChangeMode}
              equalWidth
            />
          </View>

          <View style={{ marginTop: 28, flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <AppButton label="Reset" variant="outline" onPress={onReset} />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <AppButton label="Apply Filters" onPress={onClose} />
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
