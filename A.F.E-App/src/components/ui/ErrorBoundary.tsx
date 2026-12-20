import { Ionicons } from "@expo/vector-icons";
import React, { Component, type ErrorInfo, type ReactNode } from "react";
import { Text, View } from "react-native";
import { COLORS, RADIUS } from "@/src/config/theme";
import { AppButton } from "./AppButton";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Unhandled UI error:", error.message, info.componentStack);
  }

  private handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: COLORS.canvas,
            paddingHorizontal: 32,
          }}
        >
          <View
            style={{
              marginBottom: 16,
              height: 56,
              width: 56,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: RADIUS.lg,
              backgroundColor: COLORS.dangerSoft,
              borderWidth: 1,
              borderColor: COLORS.dangerBorder,
            }}
          >
            <Ionicons name="warning-outline" size={28} color={COLORS.danger} />
          </View>
          <Text
            style={{
              textAlign: "center",
              fontFamily: "Poppins-SemiBold",
              fontSize: 18,
              color: COLORS.ink,
            }}
          >
            Something went wrong
          </Text>
          <Text
            style={{
              marginTop: 8,
              textAlign: "center",
              fontFamily: "Poppins-Regular",
              fontSize: 14,
              lineHeight: 20,
              color: COLORS.inkMuted,
            }}
          >
            An unexpected display error occurred. Please reload this screen to continue.
          </Text>
          <View style={{ marginTop: 24 }}>
            <AppButton label="Try Again" onPress={this.handleReset} />
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}
