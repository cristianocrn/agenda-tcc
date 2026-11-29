import React from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { useTheme } from "@/theme/ThemeContext";
import { elevationStyle, RADIUS, SPACING } from "./tokens";
import { interactionStyle } from "./interaction";

export type CardProps = {
  children: React.ReactNode;
  padding?: keyof typeof SPACING | number;
  elevated?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  busy?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};
export const Card = React.memo(function Card({
  children,
  padding = "lg",
  elevated = false,
  onPress,
  accessibilityLabel,
  busy,
  style,
  testID,
}: CardProps) {
  const { colors } = useTheme();
  const base: StyleProp<ViewStyle> = [
    styles.card,
    {
      padding: typeof padding === "number" ? padding : SPACING[padding],
      backgroundColor: colors.surface,
      borderColor: colors.border,
    },
    elevationStyle(elevated ? 1 : 0, Platform.OS, colors.text) as ViewStyle,
    style,
  ];
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        aria-busy={busy}
        testID={testID}
        style={(state) => [
          base,
          interactionStyle(
            state as typeof state & {
              hovered?: boolean;
              focused?: boolean;
            },
            colors.accentText,
          ),
        ]}
      >
        {children}
      </Pressable>
    );
  }
  return (
    <View
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      aria-busy={busy}
      testID={testID}
      style={base}
    >
      {children}
    </View>
  );
});
const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: RADIUS.lg,
  },
});
