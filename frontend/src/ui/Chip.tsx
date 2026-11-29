import React from "react";
import { Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeContext";
import { Text } from "./Text";
import { hitSlopFor, RADIUS, SPACING } from "./tokens";
import { resolveChipColors } from "./variants";
import { interactionStyle } from "./interaction";
import type { IoniconName } from "./interaction";

export type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  icon?: IoniconName;
  count?: number;
};
export const Chip = React.memo(function Chip({
  label,
  selected = false,
  onPress,
  disabled = false,
  icon,
  count,
}: ChipProps) {
  const { colors } = useTheme();
  const palette = resolveChipColors(selected, disabled, colors);
  return <Pressable
    onPress={onPress}
    disabled={disabled}
    hitSlop={hitSlopFor(36)}
    accessibilityRole="button"
    aria-selected={selected}
    aria-disabled={disabled}
    style={(state) => [
      styles.chip,
      { backgroundColor: palette.backgroundColor, borderColor: palette.borderColor },
      interactionStyle(
        state as typeof state & {
          hovered?: boolean;
          focused?: boolean;
        }, colors.accentText,
      ),
    ]}
  >
    {icon ? <Ionicons name={icon} size={16} color={palette.textColor} /> : null}
    <Text variant="secondary" weight="medium" color={palette.textColor}>
      {label}{count !== undefined ? ` ${count}` : ""}
    </Text>
  </Pressable>;
});
const styles = StyleSheet.create({
  chip: {
    minHeight: 36, paddingVertical: SPACING.xs, alignSelf: "flex-start", flexDirection: "row",
    alignItems: "center", gap: SPACING.xs, paddingHorizontal: SPACING.md, borderWidth: 1,
    borderRadius: RADIUS.pill,
  },
});
