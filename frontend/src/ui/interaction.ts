import { Platform } from "react-native";
import type React from "react";
import type { ViewStyle } from "react-native";

export type IoniconName =
  React.ComponentProps<typeof import("@expo/vector-icons").Ionicons>["name"];

export function interactionStyle(
  state: {
    pressed: boolean;
    hovered?: boolean;
    focused?: boolean;
  },
  color: string,
): ViewStyle {
  return {
    opacity: state.pressed ? 0.85 : state.hovered ? 0.92 : 1,
    ...(Platform.OS === "web" && state.focused
      ? {
        outlineColor: color,
        outlineWidth: 2,
        outlineStyle: "solid",
        outlineOffset: 2,
      }
      : {}),
  } as ViewStyle;
}
