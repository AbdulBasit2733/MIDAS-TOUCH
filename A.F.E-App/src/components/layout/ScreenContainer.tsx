import React from "react";
import { View, type ViewProps } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

interface ScreenContainerProps extends ViewProps {
  edges?: Edge[];
  className?: string;
}

export function ScreenContainer({
  edges = ["top"],
  className = "",
  children,
  ...rest
}: ScreenContainerProps) {
  return (
    <SafeAreaView
      edges={edges}
      className={`flex-1 bg-canvas ${className}`}
      {...rest}
    >
      <View className="flex-1">{children}</View>
    </SafeAreaView>
  );
}
