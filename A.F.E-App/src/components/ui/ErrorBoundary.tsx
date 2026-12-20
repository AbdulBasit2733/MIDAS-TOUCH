import { Ionicons } from "@expo/vector-icons";
import React, { Component, type ErrorInfo, type ReactNode } from "react";
import { Text, View } from "react-native";
import { COLORS } from "@/src/config/theme";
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
        <View className="flex-1 items-center justify-center bg-canvas px-8">
          <View className="mb-4 h-14 w-14 items-center justify-center rounded-2xl bg-danger-soft border border-danger-border">
            <Ionicons name="warning-outline" size={28} color={COLORS.danger} />
          </View>
          <Text className="text-center font-poppins-bold text-lg text-ink">
            Something went wrong
          </Text>
          <Text className="mt-2 text-center font-poppins-regular text-sm text-ink-muted leading-5">
            An unexpected display error occurred. Please reload this screen to continue.
          </Text>
          <View className="mt-6">
            <AppButton label="Try Again" onPress={this.handleReset} />
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}
