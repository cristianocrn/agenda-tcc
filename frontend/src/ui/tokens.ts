import { withAlpha } from "@/theme/colorUtils";

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;
export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;
export const TOUCH_TARGET = 44;
export const CONTROL_HEIGHT = {
  sm: 36,
  md: 44,
  lg: 52,
} as const;

export function hitSlopFor(height: number) {
  const n = Math.max(0, (TOUCH_TARGET - height) / 2);
  return { top: n, bottom: n, left: n, right: n };
}

export function elevationStyle(level: 0 | 1 | 2, platform: string, shadowColor: string) {
  if (!level) {
    return {};
  }
  if (platform === "web") {
    return {
      boxShadow: `0px ${level === 1 ? 2 : 6}px ${level === 1 ? 8 : 16}px ${
        withAlpha(shadowColor, level === 1 ? 0.08 : 0.14)
      }`,
    };
  }
  if (platform === "android") {
    return { elevation: level === 1 ? 2 : 6 };
  }
  if (platform === "ios") {
    return {
      shadowColor,
      shadowOffset: { width: 0, height: level === 1 ? 2 : 6 },
      shadowOpacity: level === 1 ? 0.08 : 0.14,
      shadowRadius: level === 1 ? 4 : 8,
    };
  }
  return {};
}
