import React from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { AppButton } from "./AppButton";

interface ConfirmModalProps {
  visible: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  confirmDisabled?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  children?: React.ReactNode;
}

export function ConfirmModal({
  visible,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  loading = false,
  confirmDisabled = false,
  onConfirm,
  onCancel,
  children,
}: ConfirmModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <Pressable
        onPress={loading ? undefined : onCancel}
        className="flex-1 items-center justify-center bg-slate-950/50 px-6"
      >
        <Pressable
          onPress={() => {}}
          className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6"
        >
          <Text className="font-poppins-bold text-lg text-ink">{title}</Text>
          <Text className="mt-2 font-poppins-regular text-sm text-ink-muted leading-5">
            {description}
          </Text>

          {children ? <View className="mt-4">{children}</View> : null}

          <View className="mt-6 flex-row gap-3">
            <View className="flex-1">
              <AppButton
                label={cancelLabel}
                variant="outline"
                size="md"
                onPress={onCancel}
                disabled={loading}
              />
            </View>
            <View className="flex-1">
              <AppButton
                label={confirmLabel}
                variant={destructive ? "danger" : "primary"}
                size="md"
                loading={loading}
                disabled={confirmDisabled}
                onPress={onConfirm}
              />
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
