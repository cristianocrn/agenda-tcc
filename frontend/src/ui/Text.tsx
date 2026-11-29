import React from "react";
import { Platform, StyleSheet, Text as RNText } from "react-native";
import type { StyleProp, TextProps as RNTextProps, TextStyle } from "react-native";
import { useTheme } from "@/theme/ThemeContext";
import { useInterFontsReady } from "./fonts";
import { resolveTextStyle, resolveToneColor, TEXT_VARIANTS } from "./typography";
import type { TextTone, TextVariant, TextWeight } from "./typography";

export type { TextTone, TextVariant, TextWeight } from "./typography";
export type TextProps = Omit<RNTextProps, "style"> & {
  variant?: TextVariant;
  weight?: TextWeight;
  tone?: TextTone;
  color?: string;
  align?: "left" | "center" | "right";
  style?: StyleProp<TextStyle>;
  children?: React.ReactNode;
};

const styles = StyleSheet.create({ text: { flexShrink: 1 } });

export const Text = React.memo(function Text({
  variant = "body", weight, tone = "default", color, align, style, children,
  allowFontScaling = true, maxFontSizeMultiplier, accessibilityRole, ...props
}: TextProps) {
  const { colors } = useTheme();
  const fontsReady = useInterFontsReady();
  const resolvedStyle = resolveTextStyle({ variant, weight, fontsReady, platform: Platform.OS });
  const variantConfig = TEXT_VARIANTS[variant];
  return (
    <RNText
      {...props}
      allowFontScaling={allowFontScaling}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? variantConfig.maxFontSizeMultiplier}
      accessibilityRole={accessibilityRole ?? variantConfig.role}
      style={[styles.text, resolvedStyle, { color: color ?? resolveToneColor(tone, colors), textAlign: align }, style]}
    >
      {children}
    </RNText>
  );
});

export default Text;