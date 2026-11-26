// path: lib/services/site-style.ts
import type { CSSProperties } from "react";
import type { SectionStyle, SiteSection } from "@/types/sites";
import { FONT_OPTIONS, SECTION_CATALOG } from "@/lib/services/site-sections";
import { normalizeHex } from "@/lib/utils/color";

export type StyleKey = keyof SectionStyle;

export const GRADIENT_DIRECTIONS: Record<string, string> = {
  right: "to right",
  bottom: "to bottom",
  "bottom-right": "to bottom right",
  "bottom-left": "to bottom left",
};

const COLOR_KEYS: StyleKey[] = ["background", "backgroundTo", "titleColor", "textColor", "accentColor", "borderColor"];

const ENUM_VALUES: Partial<Record<StyleKey, readonly string[]>> = {
  gradientDirection: Object.keys(GRADIENT_DIRECTIONS),
  fontFamily: FONT_OPTIONS,
  fontSize: ["small", "large", "xlarge"],
  fontWeight: ["400", "500", "600", "700"],
  letterSpacing: ["tight", "wide", "wider"],
  textAlign: ["left", "center", "right"],
  borderStyle: ["solid", "dashed", "dotted"],
  shadow: ["soft", "medium", "strong"],
  widthMode: ["boxed"],
  maxWidth: ["640", "768", "960", "1100", "1280"],
  verticalAlign: ["center", "bottom"],
};

const NUMBER_RANGES: Partial<Record<StyleKey, [number, number]>> = {
  paddingTop: [0, 400],
  paddingBottom: [0, 400],
  paddingLeft: [0, 400],
  paddingRight: [0, 400],
  marginTop: [0, 200],
  marginBottom: [0, 200],
  borderWidth: [0, 12],
  borderRadius: [0, 80],
  opacity: [20, 100],
  minHeight: [0, 1000],
};

/** Returns a safe, normalized value, or "" when the value is not allowed for this key. */
export function sanitizeStyleValue(key: StyleKey, value: string): string {
  const raw = value.trim();
  if (!raw) return "";

  if (COLOR_KEYS.includes(key)) return normalizeHex(raw) ?? "";

  const allowed = ENUM_VALUES[key];
  if (allowed) return allowed.includes(raw) ? raw : "";

  const range = NUMBER_RANGES[key];
  if (range) {
    if (!/^\d{1,4}$/.test(raw)) return "";
    const n = Number(raw);
    return n >= range[0] && n <= range[1] ? String(n) : "";
  }

  return "";
}

/** Merges a patch into a style. An empty value removes the key. Invalid values are ignored. */
export function patchStyle(
  style: SectionStyle | undefined,
  patch: Partial<Record<StyleKey, string>>
): SectionStyle | undefined {
  const next: SectionStyle = { ...(style ?? {}) };
  for (const [key, value] of Object.entries(patch) as Array<[StyleKey, string | undefined]>) {
    if (value === undefined) continue;
    if (value === "") {
      delete next[key];
      continue;
    }
    const clean = sanitizeStyleValue(key, value);
    if (clean) next[key] = clean;
  }
  return Object.keys(next).length > 0 ? next : undefined;
}

export function sectionTitle(section: SiteSection): string {
  return section.name?.trim() || SECTION_CATALOG[section.type]?.label || section.type;
}

const SHADOWS: Record<string, string> = {
  soft: "0 4px 14px rgba(0,0,0,0.12)",
  medium: "0 10px 30px rgba(0,0,0,0.2)",
  strong: "0 20px 50px rgba(0,0,0,0.35)",
};
const FONT_SIZES: Record<string, string> = { small: "0.9em", large: "1.15em", xlarge: "1.3em" };
const LETTER_SPACING: Record<string, string> = { tight: "-0.02em", wide: "0.05em", wider: "0.1em" };

const px = (value: string | undefined): string | undefined => (value ? `${value}px` : undefined);

/** CSS for the extra style keys, applied to the wrapper of a section in the preview and on the live site. */
export function sectionCss(style: SectionStyle | undefined): CSSProperties {
  if (!style) return {};
  const css: CSSProperties = {};

  if (style.paddingTop) css.paddingTop = px(style.paddingTop);
  if (style.paddingBottom) css.paddingBottom = px(style.paddingBottom);
  if (style.paddingLeft) css.paddingLeft = px(style.paddingLeft);
  if (style.paddingRight) css.paddingRight = px(style.paddingRight);
  if (style.marginTop) css.marginTop = px(style.marginTop);
  if (style.marginBottom) css.marginBottom = px(style.marginBottom);

  if (style.borderWidth && style.borderWidth !== "0") {
    css.borderWidth = px(style.borderWidth);
    css.borderStyle = style.borderStyle ?? "solid";
    css.borderColor = normalizeHex(style.borderColor) ?? "currentColor";
  }
  if (style.borderRadius) {
    css.borderRadius = px(style.borderRadius);
    css.overflow = "hidden";
  }
  if (style.shadow && SHADOWS[style.shadow]) css.boxShadow = SHADOWS[style.shadow];
  if (style.opacity) css.opacity = Number(style.opacity) / 100;

  if (style.fontFamily) css.fontFamily = `"${style.fontFamily}", system-ui, sans-serif`;
  if (style.fontSize && FONT_SIZES[style.fontSize]) css.fontSize = FONT_SIZES[style.fontSize];
  if (style.fontWeight) css.fontWeight = Number(style.fontWeight);
  if (style.letterSpacing && LETTER_SPACING[style.letterSpacing]) css.letterSpacing = LETTER_SPACING[style.letterSpacing];
  if (style.textAlign) css.textAlign = style.textAlign as CSSProperties["textAlign"];

  if (style.minHeight && style.minHeight !== "0") css.minHeight = px(style.minHeight);
  if (style.widthMode === "boxed") {
    css.maxWidth = px(style.maxWidth ?? "1100");
    css.marginLeft = "auto";
    css.marginRight = "auto";
  }
  if (style.verticalAlign) {
    css.display = "flex";
    css.flexDirection = "column";
    css.justifyContent = style.verticalAlign === "center" ? "center" : "flex-end";
  }

  return css;
}