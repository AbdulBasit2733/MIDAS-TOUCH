import React from "react";
import { View, type ViewProps } from "react-native";

interface AppCardProps extends ViewProps {
  padded?: boolean;
  className?: string;
}

/** Single-elevation surface card (1px border, crisp 16px radius, no ghost shadow). */
export function AppCard({
  padded = true,
  className = "",
  children,
  ...rest
}: AppCardProps) {
  return (
    <View
      className={`bg-surface border border-border rounded-2xl ${
        padded ? "p-4" : ""
      } ${className}`}
      {...rest}
    >
      {children}
    </View>
  );
}
