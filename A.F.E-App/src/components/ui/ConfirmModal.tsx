import React from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import { RADIUS, SPACING } from "@/src/config/theme";
import { useTheme } from "@/src/hooks/use-theme";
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
  const { colors, raised } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <Pressable
          onPress={loading ? undefined : onCancel}
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.scrim,
            paddingHorizontal: SPACING.xl,
          }}
        >
          <Pressable
            onPress={() => {}}
            style={{
              width: "100%",
              maxWidth: 384,
              borderRadius: RADIUS.xl,
              borderCurve: "continuous",
              backgroundColor: colors.elevated,
              ...raised,
              borderWidth: 1,
              borderColor: colors.hairline,
              padding: SPACING["2xl"],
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
            <Text
              style={{
                marginTop: 8,
                fontFamily: "Poppins-Regular",
                fontSize: 13.5,
                lineHeight: 20,
                color: colors.inkMuted,
              }}
            >
              {description}
            </Text>

            {children ? <View style={{ marginTop: 16 }}>{children}</View> : null}

            <View style={{ marginTop: 24, flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <AppButton
                  label={cancelLabel}
                  variant="outline"
                  size="md"
                  onPress={onCancel}
                  disabled={loading}
                />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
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
      </KeyboardAvoidingView>
    </Modal>
  );
}
