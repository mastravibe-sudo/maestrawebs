// path: types/sites.ts

export type SiteStatus = "draft" | "published" | "suspended";

export type SectionType =
  | "hero"
  | "about"
  | "services"
  | "gallery"
  | "testimonials"
  | "pricing"
  | "team"
  | "faq"
  | "contact"
  | "custom";

export type BlockType = "heading" | "text" | "image" | "button" | "spacer";

export type SectionFieldValue =
  | string
  | number
  | boolean
  | string[]
  | Array<Record<string, string>>;

export interface SiteBlock {
  id: string;
  type: BlockType;
  hidden?: boolean;
  content: Record<string, string>;
}

export interface SectionStyle {
  background?: string;
  backgroundTo?: string;
  gradientDirection?: string;
  titleColor?: string;
  textColor?: string;
  accentColor?: string;
  borderColor?: string;
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
  letterSpacing?: string;
  textAlign?: string;
  paddingTop?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  paddingRight?: string;
  marginTop?: string;
  marginBottom?: string;
  borderWidth?: string;
  borderStyle?: string;
  borderRadius?: string;
  shadow?: string;
  opacity?: string;
  widthMode?: string;
  maxWidth?: string;
  minHeight?: string;
  verticalAlign?: string;
  /** Background image of a section (set from the editor, never by the AI). */
  bgImage?: string;
}

export interface SiteSection {
  id: string;
  type: SectionType;
  name?: string;
  hidden?: boolean;
  style?: SectionStyle;
  content: Record<string, SectionFieldValue>;
  blocks?: SiteBlock[];
}

export interface SitePage {
  slug: string;
  title: string;
  sections: SiteSection[];
}

export interface SiteContent {
  pages: SitePage[];
}

export interface ExtraColor {
  id: string;
  name: string;
  value: string;
}

export interface SiteTheme {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontHeading: string;
  fontBody: string;
  palette?: ExtraColor[];
  /** Id of the design preset applied by the AI. Used to style newly added sections the same way. */
  preset?: string;
}

export interface Template {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  preview_image_url: string | null;
  default_theme: SiteTheme;
  default_content: SiteContent;
  is_active: boolean;
  created_at: string;
}

export interface Site {
  id: string;
  owner_id: string;
  template_id: string | null;
  name: string;
  subdomain: string;
  status: SiteStatus;
  theme: SiteTheme;
  draft_content: SiteContent;
  published_theme: SiteTheme | null;
  published_content: SiteContent | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}