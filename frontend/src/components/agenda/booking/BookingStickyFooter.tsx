import React from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/theme/ThemeContext";
import { withAlpha } from "@/theme/colorUtils";
import { SPACING } from "@/ui/tokens";

export function BookingStickyFooter({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient
      colors={[withAlpha(colors.background, 0), colors.background, colors.background]}
      locations={[0, 0.3, 1]}
      style={{ paddingHorizontal: SPACING.xl, paddingTop: SPACING.sm, paddingBottom: Math.max(SPACING.sm, insets.bottom) }}
    >
      {children}
    </LinearGradient>
  );
}