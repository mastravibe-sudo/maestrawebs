// path: lib/services/site-theme.ts
import type { ExtraColor, SectionStyle, SiteTheme } from "@/types/sites";
import { FONT_OPTIONS, newId } from "@/lib/services/site-sections";
import { GRADIENT_DIRECTIONS } from "@/lib/services/site-style";
import { contrastRatio, mixColors, normalizeHex, readableOn } from "@/lib/utils/color";

export type ThemeColorKey = "primaryColor" | "secondaryColor" | "backgroundColor" | "textColor";
export type ThemeFontKey = "fontHeading" | "fontBody";

export const THEME_COLOR_FIELDS: Array<{ key: ThemeColorKey; label: string }> = [
  { key: "primaryColor", label: "Primary (buttons, accents)" },
  { key: "secondaryColor", label: "Secondary (titles)" },
  { key: "backgroundColor", label: "Background" },
  { key: "textColor", label: "Text" },
];

export interface ThemePreset {
  name: string;
  colors: Record<ThemeColorKey, string>;
}

export const THEME_PRESETS: ThemePreset[] = [
  { name: "Ocean", colors: { primaryColor: "#0ea5e9", secondaryColor: "#0369a1", backgroundColor: "#f8fafc", textColor: "#0f172a" } },
  { name: "Sunset", colors: { primaryColor: "#f97316", secondaryColor: "#be123c", backgroundColor: "#fff7ed", textColor: "#431407" } },
  { name: "Forest", colors: { primaryColor: "#16a34a", secondaryColor: "#166534", backgroundColor: "#f0fdf4", textColor: "#052e16" } },
  { name: "Royal", colors: { primaryColor: "#7c3aed", secondaryColor: "#4c1d95", backgroundColor: "#faf5ff", textColor: "#1e1b4b" } },
  { name: "Midnight", colors: { primaryColor: "#6366f1", secondaryColor: "#a78bfa", backgroundColor: "#0b1020", textColor: "#e5e7eb" } },
  { name: "Rose", colors: { primaryColor: "#e11d48", secondaryColor: "#9f1239", backgroundColor: "#fff1f2", textColor: "#4c0519" } },
  { name: "Mono", colors: { primaryColor: "#111827", secondaryColor: "#4b5563", backgroundColor: "#ffffff", textColor: "#111827" } },
];

export const MAX_EXTRA_COLORS = 8;

export function createExtraColor(index: number): ExtraColor {
  return { id: newId("color"), name: `Color ${index}`, value: "#f59e0b" };
}

export interface PaletteSwatch {
  label: string;
  value: string;
}

export function themePalette(theme: SiteTheme): PaletteSwatch[] {
  const base: PaletteSwatch[] = [
    { label: "Primary", value: theme.primaryColor },
    { label: "Secondary", value: theme.secondaryColor },
    { label: "Background", value: theme.backgroundColor },
    { label: "Text", value: theme.textColor },
  ];
  const extras = (theme.palette ?? []).map((color) => ({ label: color.name, value: color.value }));
  return [...base, ...extras];
}

export function applyStyleChange(
  style: SectionStyle | undefined,
  key: keyof SectionStyle,
  value: string
): SectionStyle | undefined {
  const next: SectionStyle = { ...(style ?? {}) };
  if (value) {
    next[key] = value;
  } else {
    delete next[key];
  }
  return Object.keys(next).length > 0 ? next : undefined;
}

export function sectionBackground(style: SectionStyle | undefined): string | undefined {
  const from = normalizeHex(style?.background);
  if (!from) return undefined;
  const to = normalizeHex(style?.backgroundTo);
  const direction = GRADIENT_DIRECTIONS[style?.gradientDirection ?? ""] ?? "135deg";
  return to ? `linear-gradient(${direction}, ${from}, ${to})` : from;
}

/**
 * Makes sure titles and body text can be read on the page background.
 * A pale title on a pale page (or the reverse) is corrected instead of being shown unreadable.
 * Returns the same object when nothing needs fixing.
 */
export function ensureReadableTheme(theme: SiteTheme): SiteTheme {
  const bg = normalizeHex(theme.backgroundColor);
  if (!bg) return theme;

  let textColor = theme.textColor;
  const text = normalizeHex(textColor);
  if (!text || contrastRatio(text, bg) < 4) textColor = readableOn(bg);

  let secondaryColor = theme.secondaryColor;
  const secondary = normalizeHex(secondaryColor);
  if (!secondary || contrastRatio(secondary, bg) < 3) {
    const primary = normalizeHex(theme.primaryColor);
    secondaryColor = primary && contrastRatio(primary, bg) >= 3 ? primary : readableOn(bg);
  }

  return textColor === theme.textColor && secondaryColor === theme.secondaryColor
    ? theme
    : { ...theme, textColor, secondaryColor };
}

/** Returns the theme a single section should use, including its own color and font overrides. */
export function resolveSectionTheme(rawTheme: SiteTheme, style: SectionStyle | undefined): SiteTheme {
  const theme = ensureReadableTheme(rawTheme);
  if (!style) return theme;

  const from = normalizeHex(style.background);
  const to = normalizeHex(style.backgroundTo);
  const backdrop = from ? (to ? mixColors(from, to, 0.5) : from) : null;
  const onImage = Boolean(style.bgImage) && !backdrop;

  const textColor =
    normalizeHex(style.textColor) ?? (backdrop ? readableOn(backdrop) : onImage ? "#ffffff" : theme.textColor);

  let secondaryColor = normalizeHex(style.titleColor) ?? theme.secondaryColor;
  if (!style.titleColor) {
    if (onImage) {
      secondaryColor = "#ffffff";
    } else if (backdrop) {
      const current = normalizeHex(secondaryColor);
      if (!current || contrastRatio(current, backdrop) < 3) secondaryColor = readableOn(backdrop);
    }
  }

  const font = style.fontFamily && FONT_OPTIONS.includes(style.fontFamily) ? style.fontFamily : null;

  return {
    ...theme,
    textColor,
    secondaryColor,
    primaryColor: normalizeHex(style.accentColor) ?? theme.primaryColor,
    backgroundColor: from ?? theme.backgroundColor,
    fontHeading: font ?? theme.fontHeading,
    fontBody: font ?? theme.fontBody,
  };
}