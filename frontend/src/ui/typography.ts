import type { AppColors } from "@/theme/colors";

export type TextVariant = "display" | "heading" | "title" | "body" | "secondary" | "caption";
export type TextWeight = "regular" | "medium" | "semibold" | "bold";
export type TextTone = "default" | "muted" | "accent" | "success" | "warning" | "danger" | "info" | "onButton";

export const TEXT_VARIANTS: Record<TextVariant, { fontSize: number; lineHeight: number; weight: TextWeight; letterSpacing: number; maxFontSizeMultiplier?: number; role?: "header" }> = {
  display: { fontSize: 26, lineHeight: 32, weight: "bold", letterSpacing: -0.4, maxFontSizeMultiplier: 1.6, role: "header" },
  heading: { fontSize: 20, lineHeight: 26, weight: "semibold", letterSpacing: -0.2, maxFontSizeMultiplier: 1.8, role: "header" },
  title: { fontSize: 15, lineHeight: 20, weight: "semibold", letterSpacing: 0 },
  body: { fontSize: 14, lineHeight: 20, weight: "regular", letterSpacing: 0 },
  secondary: { fontSize: 13, lineHeight: 18, weight: "regular", letterSpacing: 0 },
  caption: { fontSize: 12, lineHeight: 16, weight: "regular", letterSpacing: 0.1 },
};

export const FONT_WEIGHT_VALUE: Record<TextWeight, "400" | "500" | "600" | "700"> = {
  regular: "400", medium: "500", semibold: "600", bold: "700",
};
export const INTER_FAMILY: Record<TextWeight, string> = {
  regular: "Inter-Regular", medium: "Inter-Medium", semibold: "Inter-SemiBold", bold: "Inter-Bold",
};
export const WEB_FALLBACK_STACK = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

type ToneColors = Pick<AppColors, "text" | "textMutedSafe" | "accentText" | "successText" | "warningText" | "dangerText" | "infoText" | "buttonTextSafe">;

export function resolveToneColor(tone: TextTone, colors: ToneColors): string {
  const keys: Record<TextTone, keyof ToneColors> = {
    default: "text", muted: "textMutedSafe", accent: "accentText", success: "successText",
    warning: "warningText", danger: "dangerText", info: "infoText", onButton: "buttonTextSafe",
  };
  return colors[keys[tone]];
}

export function resolveTextStyle(opts: { variant: TextVariant; weight?: TextWeight; fontsReady: boolean; platform: string }): {
  fontSize: number; lineHeight: number; letterSpacing: number; fontFamily?: string; fontWeight: "normal" | "400" | "500" | "600" | "700";
} {
  const { fontSize, lineHeight, letterSpacing, weight: defaultWeight } = TEXT_VARIANTS[opts.variant];
  const weight = opts.weight ?? defaultWeight;
  if (!opts.fontsReady) return { fontSize, lineHeight, letterSpacing, fontWeight: FONT_WEIGHT_VALUE[weight] };
  const family = INTER_FAMILY[weight];
  return { fontSize, lineHeight, letterSpacing, fontFamily: opts.platform === "web" ? `${family}, ${WEB_FALLBACK_STACK}` : family, fontWeight: "normal" };
}