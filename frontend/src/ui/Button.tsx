import React from "react";
import { ActivityIndicator, Pressable, StyleSheet } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";
import { Text } from "./Text";
import { CONTROL_HEIGHT, hitSlopFor, RADIUS, SPACING } from "./tokens";
import { resolveButtonColors } from "./variants";
import type { ButtonVariant } from "./variants";
import { interactionStyle } from "./interaction";
import type { IoniconName } from "./interaction";

export type ButtonProps = {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  icon?: IoniconName;
  iconPosition?: "left" | "right";
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

export const Button = React.memo(function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  iconPosition = "left",
  loading = false,
  disabled = false,
  fullWidth,
  accessibilityLabel,
  accessibilityHint,
  testID,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const blocked = disabled || loading;
  const palette = resolveButtonColors(variant, blocked, colors);
  const symbol = loading ? <ActivityIndicator color={palette.textColor} size="small" /> : icon
    ? <Ionicons name={icon} size={18} color={palette.textColor} /> : null;
  return <Pressable
    onPress={onPress}
    disabled={blocked}
    hitSlop={hitSlopFor(CONTROL_HEIGHT[size])}
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}
    accessibilityHint={accessibilityHint}
    aria-disabled={blocked}
    aria-busy={loading}
    testID={testID}
    style={(state) => [
      styles.button,
      {
        minHeight: CONTROL_HEIGHT[size],
        backgroundColor: palette.backgroundColor,
        borderColor: palette.borderColor,
        alignSelf: fullWidth ? "stretch" : undefined,
      },
      interactionStyle(
        state as typeof state & {
          hovered?: boolean;
          focused?: boolean;
        }, colors.accentText,
      ),
      style,
    ]}
  >
    {iconPosition === "left" ? symbol : null}
    <Text
      variant={size === "sm" ? "secondary" : "title"}
      weight="semibold"
      color={palette.textColor}
    >
      {title}
    </Text>
    {iconPosition === "right" ? symbol : null}
  </Pressable>;
});

const styles = StyleSheet.create({
  button: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
  },
});
