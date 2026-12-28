// path: lib/services/ai-actions.ts
// Shared by the API route (validation) and the editor (apply + describe). No server-only imports here.
import type { BlockType, SectionStyle, SectionType, SiteBlock, SiteSection, SiteTheme } from "@/types/sites";
import { ADDABLE_SECTION_TYPES, FONT_OPTIONS, SECTION_CATALOG, createSection } from "@/lib/services/site-sections";
import { createBlock } from "@/lib/services/site-blocks";
import { patchStyle, sanitizeStyleValue, sectionTitle, type StyleKey } from "@/lib/services/site-style";
import { normalizeHex } from "@/lib/utils/color";
import { applyPresetTheme, applyPresetToPages, getPreset } from "@/lib/services/design-presets";
import { MAX_PAGES, createPage, findPage, getSections, setSections, slugify, uniqueSlug } from "@/lib/services/site-pages";
import type { EditorState } from "@/app/components/customer/useEditorHistory";

export type StylePatch = Partial<Record<StyleKey, string>>;
export type ContentPatch = Record<string, string>;
export type ThemeKey = "primaryColor" | "secondaryColor" | "backgroundColor" | "textColor" | "fontHeading" | "fontBody";
export type ThemePatch = Partial<Record<ThemeKey, string>>;

export interface AiBlockSpec {
  blockType: BlockType;
  content?: ContentPatch;
}

export interface AiSectionSpec {
  sectionType: SectionType;
  content?: ContentPatch;
  style?: StylePatch;
  blocks?: AiBlockSpec[];
}

export type AiAction =
  | { type: "set_theme"; patch: ThemePatch }
  | { type: "set_site_name"; name: string }
  | { type: "add_section"; sectionType: SectionType; afterId?: string; content?: ContentPatch; style?: StylePatch; blocks?: AiBlockSpec[] }
  | { type: "update_section"; id: string; content?: ContentPatch; style?: StylePatch; name?: string; hidden?: boolean }
  | { type: "remove_section"; id: string }
  | { type: "move_section"; id: string; toIndex: number }
  | { type: "add_block"; sectionId: string; blockType: BlockType; content?: ContentPatch }
  | { type: "update_block"; sectionId: string; blockId: string; content: ContentPatch }
  | { type: "remove_block"; sectionId: string; blockId: string }
  | { type: "replace_sections"; sections: AiSectionSpec[] }
  | { type: "add_page"; title: string; slug?: string; sections?: AiSectionSpec[] }
  | { type: "rename_page"; slug: string; title?: string; newSlug?: string }
  | { type: "remove_page"; slug: string }
  | { type: "apply_preset"; presetId: string };

/** Text fields the AI may set on each block type. null means free text, an array lists the allowed values. */
export const BLOCK_FIELDS: Record<BlockType, Record<string, readonly string[] | null>> = {
  heading: { text: null, size: ["small", "medium", "large"], align: ["left", "center", "right"] },
  text: { text: null, align: ["left", "center", "right"] },
  image: { alt: null, width: ["medium", "full"] },
  button: { label: null, style: ["solid", "outline"], align: ["left", "center", "right"] },
  spacer: { height: ["small", "medium", "large"] },
};

const AI_STYLE_KEYS: StyleKey[] = [
  "background",
  "backgroundTo",
  "gradientDirection",
  "titleColor",
  "textColor",
  "accentColor",
  "borderColor",
  "fontFamily",
  "fontSize",
  "fontWeight",
  "letterSpacing",
  "textAlign",
  "paddingTop",
  "paddingBottom",
  "paddingLeft",
  "paddingRight",
  "marginTop",
  "marginBottom",
  "borderWidth",
  "borderStyle",
  "borderRadius",
  "shadow",
  "opacity",
  "widthMode",
  "maxWidth",
  "minHeight",
  "verticalAlign",
];

const THEME_COLOR_KEYS: ThemeKey[] = ["primaryColor", "secondaryColor", "backgroundColor", "textColor"];
const THEME_FONT_KEYS: ThemeKey[] = ["fontHeading", "fontBody"];

const MAX_ACTIONS = 30;
const MAX_REPLACE_SECTIONS = 12;
const MAX_BLOCKS_PER_SECTION = 6;
const MAX_PAGE_SECTIONS = 8;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value: unknown, max: number): string | null {
  if (typeof value === "string") return value.trim().slice(0, max);
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

function asSectionType(value: unknown): SectionType | null {
  return typeof value === "string" && (ADDABLE_SECTION_TYPES as string[]).includes(value) ? (value as SectionType) : null;
}

function asBlockType(value: unknown): BlockType | null {
  return typeof value === "string" && value in BLOCK_FIELDS ? (value as BlockType) : null;
}

function sanitizeSectionContent(type: SectionType, raw: unknown): ContentPatch | undefined {
  if (!isRecord(raw)) return undefined;
  const out: ContentPatch = {};
  for (const field of SECTION_CATALOG[type]?.fields ?? []) {
    // Only plain text style fields. Images and videos are never set by the AI.
    if (field.kind !== "text" && field.kind !== "textarea" && field.kind !== "select") continue;
    if (!(field.key in raw)) continue;
    const value = str(raw[field.key], field.kind === "textarea" ? 600 : 160);
    if (value === null) continue;
    if (field.kind === "select" && field.options && !field.options.includes(value)) continue;
    out[field.key] = value;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function sanitizeBlockContent(type: BlockType, raw: unknown): ContentPatch | undefined {
  if (!isRecord(raw)) return undefined;
  const allowed = BLOCK_FIELDS[type];
  const out: ContentPatch = {};
  for (const [key, options] of Object.entries(allowed)) {
    if (!(key in raw)) continue;
    const value = str(raw[key], 400);
    if (value === null) continue;
    if (options && !options.includes(value)) continue;
    out[key] = value;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function sanitizeSectionBlocks(raw: unknown, requireVisibleContent: boolean): AiBlockSpec[] {
  const blocks: AiBlockSpec[] = [];
  if (!Array.isArray(raw)) return blocks;

  for (const item of raw.slice(0, MAX_BLOCKS_PER_SECTION)) {
    if (!isRecord(item)) continue;
    const blockType = asBlockType(item.blockType);
    if (!blockType) continue;

    const content = sanitizeBlockContent(blockType, item.content);

    if (requireVisibleContent) {
      // Custom AI sections must contain real heading and paragraph content.
      // Image, spacer and button blocks are excluded here because they cannot
      // guarantee meaningful, working content without additional editor data.
      if (blockType !== "heading" && blockType !== "text") continue;

      const text = content?.text?.trim() ?? "";
      if (
        !text ||
        /^(?:new heading|write (?:your )?text here\.?|your headline here|lorem ipsum)$/i.test(text)
      ) {
        continue;
      }
    }

    blocks.push({ blockType, content });
  }

  if (requireVisibleContent) {
    const hasHeading = blocks.some(
      (block) => block.blockType === "heading" && Boolean(block.content?.text?.trim())
    );
    const hasText = blocks.some(
      (block) => block.blockType === "text" && Boolean(block.content?.text?.trim())
    );

    if (!hasHeading || !hasText) return [];
  }

  return blocks;
}

function sanitizeStylePatch(raw: unknown): StylePatch | undefined {
  if (!isRecord(raw)) return undefined;
  const out: StylePatch = {};
  for (const key of AI_STYLE_KEYS) {
    if (!(key in raw)) continue;
    const value = str(raw[key], 40);
    if (value === null) continue;
    // An empty string clears the property. Anything else must survive the editor's own validation.
    if (value === "" || sanitizeStyleValue(key, value) !== "") out[key] = value;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function sanitizeThemePatch(raw: unknown): ThemePatch | undefined {
  if (!isRecord(raw)) return undefined;
  const out: ThemePatch = {};
  for (const key of THEME_COLOR_KEYS) {
    const value = raw[key];
    const hex = typeof value === "string" ? normalizeHex(value) : null;
    if (hex) out[key] = hex;
  }
  for (const key of THEME_FONT_KEYS) {
    const value = raw[key];
    if (typeof value === "string" && FONT_OPTIONS.includes(value)) out[key] = value;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function sanitizeSectionSpec(raw: unknown): AiSectionSpec | null {
  if (!isRecord(raw)) return null;
  const sectionType = asSectionType(raw.sectionType);
  if (!sectionType) return null;

  const blocks = sanitizeSectionBlocks(raw.blocks, sectionType === "custom");
  if (sectionType === "custom" && blocks.length === 0) return null;

  return {
    sectionType,
    content: sanitizeSectionContent(sectionType, raw.content),
    style: sanitizeStylePatch(raw.style),
    blocks: blocks.length > 0 ? blocks : undefined,
  };
}

/** What the validator needs to know about the current site. */
export interface AiActionContext {
  sections: Array<{ id: string; type: SectionType; blocks: Array<{ id: string; type: BlockType }> }>;
  pages: Array<{ slug: string; title: string }>;
}

export function sanitizeActions(raw: unknown, ctx: AiActionContext): AiAction[] {
  if (!Array.isArray(raw)) return [];
  const sectionById = new Map(ctx.sections.map((section) => [section.id, section]));
  const out: AiAction[] = [];

  for (const item of raw.slice(0, MAX_ACTIONS)) {
    if (!isRecord(item) || typeof item.type !== "string") continue;

    switch (item.type) {
      case "set_theme": {
        const patch = sanitizeThemePatch(item.patch);
        if (patch) out.push({ type: "set_theme", patch });
        break;
      }
      case "set_site_name": {
        const name = str(item.name, 60);
        if (name) out.push({ type: "set_site_name", name });
        break;
      }
      case "add_section": {
        const sectionType = asSectionType(item.sectionType);
        if (!sectionType) break;
        const blocks = sanitizeSectionBlocks(item.blocks, sectionType === "custom");
        if (sectionType === "custom" && blocks.length === 0) break;

        const afterId = typeof item.afterId === "string" && sectionById.has(item.afterId) ? item.afterId : undefined;
        out.push({
          type: "add_section",
          sectionType,
          afterId,
          content: sanitizeSectionContent(sectionType, item.content),
          style: sanitizeStylePatch(item.style),
          blocks: blocks.length > 0 ? blocks : undefined,
        });
        break;
      }
      case "update_section": {
        const target = typeof item.id === "string" ? sectionById.get(item.id) : undefined;
        if (!target) break;
        const content = sanitizeSectionContent(target.type, item.content);
        const style = sanitizeStylePatch(item.style);
        const name = item.name === undefined ? undefined : (str(item.name, 60) ?? undefined);
        const hidden = typeof item.hidden === "boolean" ? item.hidden : undefined;
        if (!content && !style && name === undefined && hidden === undefined) break;
        out.push({ type: "update_section", id: target.id, content, style, name, hidden });
        break;
      }
      case "remove_section": {
        const target = typeof item.id === "string" ? sectionById.get(item.id) : undefined;
        if (target) out.push({ type: "remove_section", id: target.id });
        break;
      }
      case "move_section": {
        const target = typeof item.id === "string" ? sectionById.get(item.id) : undefined;
        const toIndex = typeof item.toIndex === "number" && Number.isInteger(item.toIndex) ? item.toIndex : null;
        if (target && toIndex !== null && toIndex >= 0 && toIndex < 100) {
          out.push({ type: "move_section", id: target.id, toIndex });
        }
        break;
      }
      case "add_block": {
        const target = typeof item.sectionId === "string" ? sectionById.get(item.sectionId) : undefined;
        const blockType = asBlockType(item.blockType);
        if (!target || !blockType) break;
        out.push({
          type: "add_block",
          sectionId: target.id,
          blockType,
          content: sanitizeBlockContent(blockType, item.content),
        });
        break;
      }
      case "update_block": {
        const target = typeof item.sectionId === "string" ? sectionById.get(item.sectionId) : undefined;
        const block = target?.blocks.find((b) => b.id === item.blockId);
        if (!target || !block) break;
        const content = sanitizeBlockContent(block.type, item.content);
        if (content) out.push({ type: "update_block", sectionId: target.id, blockId: block.id, content });
        break;
      }
      case "remove_block": {
        const target = typeof item.sectionId === "string" ? sectionById.get(item.sectionId) : undefined;
        const block = target?.blocks.find((b) => b.id === item.blockId);
        if (target && block) out.push({ type: "remove_block", sectionId: target.id, blockId: block.id });
        break;
      }
      case "apply_preset": {
        const presetId = typeof item.presetId === "string" ? item.presetId : "";
        if (getPreset(presetId) && !out.some((a) => a.type === "apply_preset")) out.push({ type: "apply_preset", presetId });
        break;
      }
      case "add_page": {
        const title = str(item.title, 40);
        if (!title) break;
        const sections: AiSectionSpec[] = [];
        if (Array.isArray(item.sections)) {
          for (const spec of item.sections.slice(0, MAX_PAGE_SECTIONS)) {
            const clean = sanitizeSectionSpec(spec);
            if (clean) sections.push(clean);
          }
        }
        const slug = typeof item.slug === "string" ? slugify(item.slug) : "";
        out.push({ type: "add_page", title, slug: slug || undefined, sections: sections.length > 0 ? sections : undefined });
        break;
      }
      case "rename_page": {
        const slug = typeof item.slug === "string" ? item.slug : "";
        if (!ctx.pages.some((page) => page.slug === slug)) break;
        const title = item.title === undefined ? undefined : (str(item.title, 40) ?? undefined);
        const newSlug = typeof item.newSlug === "string" ? slugify(item.newSlug) || undefined : undefined;
        if (!title && !newSlug) break;
        out.push({ type: "rename_page", slug, title, newSlug });
        break;
      }
      case "remove_page": {
        const slug = typeof item.slug === "string" ? item.slug : "";
        const index = ctx.pages.findIndex((page) => page.slug === slug);
        // The first page is the home page and can never be removed.
        if (index > 0) out.push({ type: "remove_page", slug });
        break;
      }
      case "replace_sections": {
        if (!Array.isArray(item.sections)) break;
        const sections: AiSectionSpec[] = [];
        for (const spec of item.sections.slice(0, MAX_REPLACE_SECTIONS)) {
          const clean = sanitizeSectionSpec(spec);
          if (clean) sections.push(clean);
        }
        if (sections.length > 0) out.push({ type: "replace_sections", sections });
        break;
      }
      default:
        break;
    }
  }

  return out;
}

function buildBlock(spec: AiBlockSpec): SiteBlock {
  const block = createBlock(spec.blockType);
  return { ...block, content: { ...block.content, ...(spec.content ?? {}) } };
}

function buildSection(spec: AiSectionSpec): SiteSection {
  const base = createSection(spec.sectionType);
  const style = spec.style ? patchStyle(undefined, spec.style) : undefined;
  const blocks = (spec.blocks ?? []).map(buildBlock);
  return {
    ...base,
    content: { ...base.content, ...(spec.content ?? {}) },
    ...(style ? { style } : {}),
    ...(blocks.length > 0 ? { blocks } : {}),
  };
}

interface SectionsView {
  name: string;
  theme: SiteTheme;
  sections: SiteSection[];
}

function mapSection(state: SectionsView, id: string, update: (section: SiteSection) => SiteSection): SectionsView {
  return { ...state, sections: state.sections.map((section) => (section.id === id ? update(section) : section)) };
}

function insertAfter(sections: SiteSection[], section: SiteSection, afterId?: string): SiteSection[] {
  const index = afterId ? sections.findIndex((s) => s.id === afterId) : -1;
  const at = index >= 0 ? index + 1 : sections.length;
  return [...sections.slice(0, at), section, ...sections.slice(at)];
}

function applySectionAction(state: SectionsView, action: AiAction): SectionsView {
  switch (action.type) {
    case "set_theme":
      return { ...state, theme: { ...state.theme, ...action.patch } as SiteTheme };
    case "set_site_name":
      return { ...state, name: action.name };
    case "add_section": {
      const section = buildSection({
        sectionType: action.sectionType,
        content: action.content,
        style: action.style,
        blocks: action.blocks,
      });
      return { ...state, sections: insertAfter(state.sections, section, action.afterId) };
    }
    case "update_section":
      return mapSection(state, action.id, (section) => ({
        ...section,
        content: action.content ? { ...section.content, ...action.content } : section.content,
        style: action.style ? patchStyle(section.style, action.style as SectionStyle) : section.style,
        ...(action.name !== undefined ? { name: action.name || undefined } : {}),
        ...(action.hidden !== undefined ? { hidden: action.hidden } : {}),
      }));
    case "remove_section":
      return { ...state, sections: state.sections.filter((section) => section.id !== action.id) };
    case "move_section": {
      const from = state.sections.findIndex((section) => section.id === action.id);
      if (from < 0) return state;
      const list = [...state.sections];
      const [moved] = list.splice(from, 1);
      list.splice(Math.min(Math.max(action.toIndex, 0), list.length), 0, moved);
      return { ...state, sections: list };
    }
    case "add_block": {
      const block = buildBlock({ blockType: action.blockType, content: action.content });
      return mapSection(state, action.sectionId, (section) => ({ ...section, blocks: [...(section.blocks ?? []), block] }));
    }
    case "update_block":
      return mapSection(state, action.sectionId, (section) => ({
        ...section,
        blocks: (section.blocks ?? []).map((block) =>
          block.id === action.blockId ? { ...block, content: { ...block.content, ...action.content } } : block
        ),
      }));
    case "remove_block":
      return mapSection(state, action.sectionId, (section) => ({
        ...section,
        blocks: (section.blocks ?? []).filter((block) => block.id !== action.blockId),
      }));
    case "replace_sections":
      return { ...state, sections: action.sections.map(buildSection) };
    default:
      return state;
  }
}

function applyOne(state: EditorState, action: AiAction, activeSlug: string): EditorState {
  switch (action.type) {
    case "apply_preset":
      return state; // applied once, after all other actions (see applyAiActions)
    case "add_page": {
      if (state.pages.length >= MAX_PAGES) return state;
      const page = createPage(action.title, state.pages.map((p) => p.slug), (action.sections ?? []).map(buildSection), action.slug);
      return { ...state, pages: [...state.pages, page] };
    }
    case "rename_page": {
      const index = state.pages.findIndex((p) => p.slug === action.slug);
      if (index < 0) return state;
      const others = state.pages.filter((_, i) => i !== index).map((p) => p.slug);
      // The home page keeps its address.
      const slug = action.newSlug && index > 0 ? uniqueSlug(action.newSlug, others) : state.pages[index].slug;
      const title = action.title ?? state.pages[index].title;
      return { ...state, pages: state.pages.map((p, i) => (i === index ? { ...p, slug, title } : p)) };
    }
    case "remove_page": {
      const index = state.pages.findIndex((p) => p.slug === action.slug);
      if (index <= 0 || state.pages.length <= 1) return state;
      return { ...state, pages: state.pages.filter((_, i) => i !== index) };
    }
    default: {
      const page = findPage(state.pages, activeSlug);
      if (!page) return state;
      const next = applySectionAction({ name: state.name, theme: state.theme, sections: page.sections }, action);
      if (next.name === state.name && next.theme === state.theme && next.sections === page.sections) return state;
      return { name: next.name, theme: next.theme, pages: setSections(state.pages, activeSlug, next.sections) };
    }
  }
}

/** Pure: returns the editor state after all actions. Section actions apply to the active page. Unknown ids are skipped silently. */
export function applyAiActions(state: EditorState, actions: AiAction[], activeSlug: string): EditorState {
  const presetAction = actions.find((a) => a.type === "apply_preset");
  const rest = actions.filter((a) => a.type !== "apply_preset");
  const next = rest.reduce((current, action) => applyOne(current, action, activeSlug), state);

  // A fresh preset restyles everything. An earlier preset only styles sections that have no style yet,
  // so sections added later match the rest of the site.
  const presetId = presetAction && presetAction.type === "apply_preset" ? presetAction.presetId : next.theme.preset;
  const preset = presetId ? getPreset(presetId) : undefined;
  if (!preset) return next;
  const fresh = Boolean(presetAction);
  return {
    ...next,
    theme: fresh ? applyPresetTheme(next.theme, preset) : next.theme,
    pages: applyPresetToPages(next.pages, preset, !fresh),
  };
}

export function isDestructive(actions: AiAction[]): boolean {
  return actions.some((action) => action.type === "replace_sections" || action.type === "remove_section" || action.type === "remove_page");
}

const THEME_LABELS: Record<string, string> = {
  primaryColor: "primary color",
  secondaryColor: "title color",
  backgroundColor: "background color",
  textColor: "text color",
  fontHeading: "heading font",
  fontBody: "body font",
};

export function describeAction(action: AiAction, state: EditorState, activeSlug: string): string {
  const pageLabel = (slug: string): string => state.pages.find((p) => p.slug === slug)?.title ?? "a page";
  const label = (id: string): string => {
    const section = getSections(state.pages, activeSlug).find((s) => s.id === id);
    return section ? sectionTitle(section) : "a section";
  };
  const typeLabel = (type: SectionType): string => SECTION_CATALOG[type]?.label ?? type;

  switch (action.type) {
    case "set_theme":
      return `Change site ${Object.keys(action.patch).map((key) => THEME_LABELS[key] ?? key).join(", ")}`;
    case "set_site_name":
      return `Rename the site to "${action.name}"`;
    case "add_section":
      return `Add a ${typeLabel(action.sectionType)} section${action.afterId ? ` after ${label(action.afterId)}` : " at the end"}`;
    case "update_section": {
      const parts: string[] = [];
      if (action.content) parts.push("text");
      if (action.style) parts.push("design");
      if (action.name !== undefined) parts.push("name");
      if (action.hidden !== undefined) parts.push(action.hidden ? "hide it" : "show it");
      return `Edit ${label(action.id)} (${parts.join(", ")})`;
    }
    case "remove_section":
      return `Delete ${label(action.id)}`;
    case "move_section":
      return `Move ${label(action.id)} to position ${action.toIndex + 1}`;
    case "add_block":
      return `Add a ${action.blockType} element to ${label(action.sectionId)}`;
    case "update_block":
      return `Edit an element in ${label(action.sectionId)}`;
    case "remove_block":
      return `Remove an element from ${label(action.sectionId)}`;
    case "replace_sections":
      return `Replace the whole page with ${action.sections.length} new sections: ${action.sections
        .map((s) => typeLabel(s.sectionType))
        .join(", ")}`;
    case "add_page":
      return `Add a new page "${action.title}"${action.sections ? ` with ${action.sections.length} section${action.sections.length === 1 ? "" : "s"}` : ""}`;
    case "rename_page":
      return `Rename page "${pageLabel(action.slug)}"${action.title ? ` to "${action.title}"` : ""}${action.newSlug && state.pages[0]?.slug !== action.slug ? ` (address /${action.newSlug})` : ""}`;
    case "apply_preset":
      return `Apply the "${getPreset(action.presetId)?.label ?? action.presetId}" design (colors, fonts and section backgrounds)`;
    case "remove_page":
      return `Delete the page "${pageLabel(action.slug)}" and everything on it`;
    default:
      return "Change the site";
  }
}

// ---------- Site summary sent to the AI ----------

export interface AiSummaryBlock {
  id: string;
  type: BlockType;
  content: Record<string, string>;
}

export interface AiSummarySection {
  id: string;
  type: SectionType;
  name?: string;
  hidden: boolean;
  content: Record<string, string>;
  blocks: AiSummaryBlock[];
}

export interface AiStateSummary {
  name: string;
  theme: Record<string, string>;
  sections: AiSummarySection[];
  pages: Array<{ slug: string; title: string }>;
  activePage: string;
}

const SUMMARY_VALUE_MAX = 100;
const SUMMARY_SECTIONS_MAX = 20;
const SUMMARY_BLOCKS_MAX = 10;
const SUMMARY_THEME_KEYS: ThemeKey[] = [...THEME_COLOR_KEYS, ...THEME_FONT_KEYS];

function summarizeContent(content: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(content)) {
    // Skip empty values and anything that looks like a media link, to save tokens.
    if (typeof value !== "string" || !value || /^(https?:|data:|blob:|\/)/i.test(value)) continue;
    out[key] = value.slice(0, SUMMARY_VALUE_MAX);
  }
  return out;
}

export function summarizeState(state: EditorState, activeSlug: string): AiStateSummary {
  const theme: Record<string, string> = {};
  for (const key of SUMMARY_THEME_KEYS) {
    const value = (state.theme as unknown as Record<string, unknown>)[key];
    if (typeof value === "string") theme[key] = value;
  }

  return {
    name: state.name,
    theme,
    pages: state.pages.map((page) => ({ slug: page.slug, title: page.title })),
    activePage: activeSlug,
    sections: getSections(state.pages, activeSlug).slice(0, SUMMARY_SECTIONS_MAX).map((section) => ({
      id: section.id,
      type: section.type,
      name: section.name,
      hidden: Boolean(section.hidden),
      content: summarizeContent(section.content),
      blocks: (section.blocks ?? []).slice(0, SUMMARY_BLOCKS_MAX).map((block) => ({
        id: block.id,
        type: block.type,
        content: summarizeContent(block.content),
      })),
    })),
  };
}

/** Server-side re-validation of the summary the browser sends. */
export function parseStateSummary(raw: unknown): AiStateSummary | null {
  if (!isRecord(raw) || !Array.isArray(raw.sections)) return null;

  const sections: AiSummarySection[] = [];
  for (const item of raw.sections.slice(0, SUMMARY_SECTIONS_MAX)) {
    if (!isRecord(item) || typeof item.id !== "string") continue;
    const type = asSectionType(item.type);
    if (!type) continue;

    const blocks: AiSummaryBlock[] = [];
    if (Array.isArray(item.blocks)) {
      for (const block of item.blocks.slice(0, SUMMARY_BLOCKS_MAX)) {
        if (!isRecord(block) || typeof block.id !== "string") continue;
        const blockType = asBlockType(block.type);
        if (!blockType) continue;
        blocks.push({
          id: block.id.slice(0, 60),
          type: blockType,
          content: summarizeContent(isRecord(block.content) ? block.content : {}),
        });
      }
    }

    sections.push({
      id: item.id.slice(0, 60),
      type,
      name: typeof item.name === "string" ? item.name.slice(0, 60) : undefined,
      hidden: item.hidden === true,
      content: summarizeContent(isRecord(item.content) ? item.content : {}),
      blocks,
    });
  }

  const theme: Record<string, string> = {};
  if (isRecord(raw.theme)) {
    for (const key of SUMMARY_THEME_KEYS) {
      const value = raw.theme[key];
      if (typeof value === "string") theme[key] = value.slice(0, 40);
    }
  }

  const pages: Array<{ slug: string; title: string }> = [];
  if (Array.isArray(raw.pages)) {
    for (const page of raw.pages.slice(0, 30)) {
      if (!isRecord(page) || typeof page.slug !== "string") continue;
      pages.push({ slug: page.slug.slice(0, 60), title: typeof page.title === "string" ? page.title.slice(0, 60) : page.slug });
    }
  }
  const activePage = typeof raw.activePage === "string" ? raw.activePage.slice(0, 60) : (pages[0]?.slug ?? "home");

  return { name: typeof raw.name === "string" ? raw.name.slice(0, 60) : "", theme, sections, pages, activePage };
}