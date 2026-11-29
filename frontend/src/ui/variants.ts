import type { AppColors } from "@/theme/colors";
import { withAlpha } from "@/theme/colorUtils";
import type { TextTone } from "./typography";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success";
export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info";

export function resolveIconButtonColors(variant: ButtonVariant, disabled: boolean, c: AppColors) {
  if (variant === "danger" && !disabled) {
    return { backgroundColor: "transparent", textColor: c.dangerText, borderColor: "transparent" };
  }
  return resolveButtonColors(variant, disabled, c);
}

export function resolveButtonColors(variant: ButtonVariant, disabled: boolean, c: AppColors) {
  if (disabled) {
    return {
      backgroundColor: c.surfaceElevated, textColor: c.textMutedSafe, borderColor: c.borderSubtle,
    };
  }
  switch (variant) {
    case "primary": return {
      backgroundColor: c.button, textColor: c.buttonTextSafe, borderColor: "transparent",
    };
    case "secondary": return {
      backgroundColor: c.surface, textColor: c.text, borderColor: c.borderStrong,
    };
    case "ghost": return {
      backgroundColor: "transparent", textColor: c.accentText, borderColor: "transparent",
    };
    case "danger": return {
      backgroundColor: c.dangerSoft, textColor: c.dangerText,
      borderColor: withAlpha(c.dangerText, .5),
    };
    case "success": return {
      backgroundColor: c.successSoft, textColor: c.successText,
      borderColor: withAlpha(c.successText, .5),
    };
  }
}

export function resolveBadgeColors(tone: BadgeTone, c: AppColors) {
  if (tone === "neutral") {
    return {
      backgroundColor: c.surfaceElevated, textColor: c.textMutedSafe, borderColor: c.borderSubtle,
    };
  }
  if (tone === "accent") {
    return { backgroundColor: c.accentSoft, textColor: c.accentOnSoft, borderColor: "transparent" };
  }
  return {
    backgroundColor: c[`${tone}Soft`], textColor: c[`${tone}Text`], borderColor: "transparent",
  };
}

export function resolveChipColors(selected: boolean, disabled: boolean, c: AppColors) {
  if (disabled) {
    return {
      backgroundColor: c.surfaceElevated, textColor: c.textMutedSafe, borderColor: c.borderSubtle,
    };
  }
  return selected
    ? { backgroundColor: c.accentSoft, textColor: c.accentOnSoft, borderColor: c.accentText }
    : { backgroundColor: c.surface, textColor: c.text, borderColor: c.borderStrong };
}

export function resolveFieldColors(
  { focused, error, disabled }: {
    focused: boolean;
    error: boolean;
    disabled: boolean;
  },
  c: AppColors,
) {
  return {
    backgroundColor: disabled ? c.surfaceElevated : c.surface,
    borderColor: disabled ? c.borderSubtle : error ? c.dangerText
      : focused ? c.accentText : c.borderStrong,
    textColor: disabled ? c.textMutedSafe : c.text,
    labelColor: c.text,
    helperColor: error ? c.dangerText : c.textMutedSafe,
    placeholderColor: c.placeholderSafe,
  };
}

export function resolveSegmentColors(selected: boolean, c: AppColors) {
  return {
    trackColor: c.surfaceElevated,
    backgroundColor: selected ? c.surface : "transparent",
    textColor: selected ? c.text : c.textMutedSafe,
    borderColor: selected ? c.borderStrong : "transparent",
  };
}

export function toneToTextTone(tone: BadgeTone): TextTone {
  return tone === "neutral" ? "muted" : tone;
}
