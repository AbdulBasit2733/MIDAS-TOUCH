import React from "react";
import { View, type ViewProps } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { useTheme } from "@/src/hooks/use-theme";

interface ScreenContainerProps extends ViewProps {
  edges?: Edge[];
  className?: string;
}

export function ScreenContainer({
  edges = ["top"],
  className = "",
  style,
  children,
  ...rest
}: ScreenContainerProps) {
  const { colors } = useTheme();
  return (
    <SafeAreaView
      edges={edges}
      className={className}
      style={[{ flex: 1, backgroundColor: colors.canvas }, style]}
      {...rest}
    >
      <View style={{ flex: 1 }}>{children}</View>
    </SafeAreaView>
  );
}
