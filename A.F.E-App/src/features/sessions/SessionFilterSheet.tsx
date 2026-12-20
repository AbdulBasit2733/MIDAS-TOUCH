import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { AppButton } from "@/src/components/ui/AppButton";
import { ChipGroup, type ChipOption } from "@/src/components/ui/ChipGroup";
import { COLORS } from "@/src/config/theme";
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
        className="flex-1 justify-end bg-slate-950/45"
      >
        <Pressable
          onPress={() => {}}
          className="rounded-t-3xl border-t border-border bg-surface px-5 pb-8 pt-4"
        >
          <View className="mb-4 h-1 w-10 self-center rounded-full bg-border-strong" />

          <View className="mb-5 flex-row items-center justify-between">
            <Text className="font-poppins-bold text-lg text-ink">
              Filter Sessions
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close filters"
              onPress={onClose}
              className="h-9 w-9 items-center justify-center rounded-full bg-surface-muted"
            >
              <Ionicons name="close" size={18} color={COLORS.inkSecondary} />
            </Pressable>
          </View>

          <View className="gap-5">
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

          <View className="mt-7 flex-row gap-3">
            <View className="flex-1">
              <AppButton label="Reset" variant="outline" onPress={onReset} />
            </View>
            <View className="flex-1">
              <AppButton label="Apply Filters" onPress={onClose} />
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
