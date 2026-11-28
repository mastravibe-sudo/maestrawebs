// path: lib/services/design-presets.ts
import type { SectionStyle, SitePage, SiteSection, SiteTheme } from "@/types/sites";

type PresetTheme = Pick<SiteTheme, "primaryColor" | "secondaryColor" | "backgroundColor" | "textColor" | "fontHeading" | "fontBody">;

export interface DesignPreset {
  id: string;
  label: string;
  bestFor: string;
  theme: PresetTheme;
  /** Style of the hero section. */
  hero: SectionStyle;
  /** Style of the 1st, 3rd, 5th... content section. */
  base: SectionStyle;
  /** Style of the 2nd, 4th... content section (gives the page a rhythm). */
  alt: SectionStyle;
  /** Style of the contact section (acts like a closing banner). */
  contact: SectionStyle;
}

const SPACE = { paddingTop: "40", paddingBottom: "40" };
const HERO_SPACE = { paddingTop: "110", paddingBottom: "110" };

export const DESIGN_PRESETS: DesignPreset[] = [
  {
    id: "restaurant-dark",
    label: "Restaurant Dark",
    bestFor: "restaurants, cafes, food delivery, bakeries, takeaways (dark premium look, red accent)",
    theme: { primaryColor: "#e11d2e", secondaryColor: "#ffffff", backgroundColor: "#0d0d10", textColor: "#e6e6ea", fontHeading: "Georgia", fontBody: "Inter" },
    hero: { background: "#0d0d10", backgroundTo: "#3b0a12", gradientDirection: "bottom-right", ...HERO_SPACE },
    base: { background: "#0d0d10", ...SPACE },
    alt: { background: "#16161b", ...SPACE },
    contact: { background: "#3b0a12", backgroundTo: "#0d0d10", gradientDirection: "bottom", ...SPACE },
  },
  {
    id: "restaurant-warm",
    label: "Restaurant Warm",
    bestFor: "family restaurants, traditional food, sweets, catering (warm cream and terracotta)",
    theme: { primaryColor: "#c2410c", secondaryColor: "#7c2d12", backgroundColor: "#fff8ef", textColor: "#2b1d14", fontHeading: "Georgia", fontBody: "Inter" },
    hero: { background: "#7c2d12", backgroundTo: "#c2410c", gradientDirection: "bottom-right", accentColor: "#fde68a", ...HERO_SPACE },
    base: { background: "#fff8ef", ...SPACE },
    alt: { background: "#fdebd3", ...SPACE },
    contact: { background: "#7c2d12", backgroundTo: "#9a3412", gradientDirection: "right", accentColor: "#fde68a", ...SPACE },
  },
  {
    id: "luxury-black-gold",
    label: "Luxury Black and Gold",
    bestFor: "luxury brands, jewelry, hotels, premium services, salons (black with gold)",
    theme: { primaryColor: "#d4af37", secondaryColor: "#e6c766", backgroundColor: "#0a0a0a", textColor: "#e9e4d6", fontHeading: "Georgia", fontBody: "Inter" },
    hero: { background: "#0a0a0a", backgroundTo: "#241c08", gradientDirection: "bottom-right", ...HERO_SPACE },
    base: { background: "#0a0a0a", ...SPACE },
    alt: { background: "#151515", ...SPACE },
    contact: { background: "#241c08", backgroundTo: "#0a0a0a", gradientDirection: "bottom", ...SPACE },
  },
  {
    id: "clinic-clean",
    label: "Clinic Clean",
    bestFor: "clinics, dentists, doctors, pharmacies, wellness, education (clean light teal)",
    theme: { primaryColor: "#0e7490", secondaryColor: "#0b3a4a", backgroundColor: "#f6fbfd", textColor: "#17313f", fontHeading: "Inter", fontBody: "Inter" },
    hero: { background: "#dff3f8", backgroundTo: "#f6fbfd", gradientDirection: "bottom", ...HERO_SPACE },
    base: { background: "#f6fbfd", ...SPACE },
    alt: { background: "#e8f4f8", ...SPACE },
    contact: { background: "#0e7490", backgroundTo: "#0b3a4a", gradientDirection: "bottom-right", accentColor: "#ffffff", ...SPACE },
  },
  {
    id: "agency-bold",
    label: "Agency Bold",
    bestFor: "agencies, studios, portfolios, creative and marketing businesses (dark with violet)",
    theme: { primaryColor: "#6d4dff", secondaryColor: "#ffffff", backgroundColor: "#0b0b12", textColor: "#e9e9f1", fontHeading: "Inter", fontBody: "Inter" },
    hero: { background: "#1a1040", backgroundTo: "#0b0b12", gradientDirection: "bottom-right", ...HERO_SPACE },
    base: { background: "#0b0b12", ...SPACE },
    alt: { background: "#12121c", ...SPACE },
    contact: { background: "#2a1a6e", backgroundTo: "#0b0b12", gradientDirection: "bottom", accentColor: "#ffffff", ...SPACE },
  },
  {
    id: "tech-modern",
    label: "Tech Modern",
    bestFor: "software, IT services, startups, online services, shops (white with blue)",
    theme: { primaryColor: "#2563eb", secondaryColor: "#0f172a", backgroundColor: "#ffffff", textColor: "#334155", fontHeading: "Inter", fontBody: "Inter" },
    hero: { background: "#eff6ff", backgroundTo: "#ffffff", gradientDirection: "bottom", ...HERO_SPACE },
    base: { background: "#ffffff", ...SPACE },
    alt: { background: "#f1f5f9", ...SPACE },
    contact: { background: "#1e3a8a", backgroundTo: "#2563eb", gradientDirection: "bottom-right", accentColor: "#ffffff", ...SPACE },
  },
  {
    id: "construction-solid",
    label: "Construction Solid",
    bestFor: "construction, real estate, repair, logistics, industrial services (charcoal with amber)",
    theme: { primaryColor: "#b45309", secondaryColor: "#1c1917", backgroundColor: "#f5f5f4", textColor: "#292524", fontHeading: "Inter", fontBody: "Inter" },
    hero: { background: "#1c1917", backgroundTo: "#44403c", gradientDirection: "bottom-right", accentColor: "#f59e0b", ...HERO_SPACE },
    base: { background: "#f5f5f4", ...SPACE },
    alt: { background: "#e7e5e4", ...SPACE },
    contact: { background: "#1c1917", accentColor: "#f59e0b", ...SPACE },
  },
];

export function getPreset(id: string): DesignPreset | undefined {
  return DESIGN_PRESETS.find((preset) => preset.id === id);
}

/** One line per preset for the AI prompt. */
export function presetGuideText(): string {
  return DESIGN_PRESETS.map((preset) => `- ${preset.id} ("${preset.label}"): ${preset.bestFor}`).join("\n");
}

export function applyPresetTheme(theme: SiteTheme, preset: DesignPreset): SiteTheme {
  return { ...theme, ...preset.theme, preset: preset.id };
}

function styleFor(preset: DesignPreset, section: SiteSection, contentIndex: number): SectionStyle {
  if (section.type === "hero") return { ...preset.hero };
  if (section.type === "contact") return { ...preset.contact };
  return { ...(contentIndex % 2 === 0 ? preset.base : preset.alt) };
}

/**
 * Applies the preset's section styles to every page.
 * onlyUnstyled = true keeps sections the customer already styled (used for newly added sections).
 */
export function applyPresetToPages(pages: SitePage[], preset: DesignPreset, onlyUnstyled: boolean): SitePage[] {
  return pages.map((page) => {
    let contentIndex = 0;
    const sections = page.sections.map((section) => {
      const isContent = section.type !== "hero" && section.type !== "contact";
      const index = contentIndex;
      if (isContent) contentIndex += 1;
      if (onlyUnstyled && section.style && Object.keys(section.style).length > 0) return section;
      return { ...section, style: styleFor(preset, section, index) };
    });
    return { ...page, sections };
  });
}