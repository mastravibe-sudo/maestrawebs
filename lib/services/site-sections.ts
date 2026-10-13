// path: lib/services/site-sections.ts
import type { SectionFieldValue, SectionType, SiteSection } from "@/types/sites";

export type FieldKind = "text" | "textarea" | "select" | "image" | "video";

export interface EditorField {
  key: string;
  label: string;
  kind: FieldKind;
  options?: string[];
  hint?: string;
  heading?: string;
  showWhen?: { key: string; in: string[] };
}

export interface SectionDefinition {
  type: SectionType;
  label: string;
  description: string;
  fields: EditorField[];
  defaults: Record<string, string>;
}

function repeat(count: number, build: (n: number) => EditorField[]): EditorField[] {
  return Array.from({ length: count }, (_, i) => build(i + 1)).flat();
}

function defaultsFor(count: number, build: (n: number) => Record<string, string>): Record<string, string> {
  return Object.assign({}, ...Array.from({ length: count }, (_, i) => build(i + 1)));
}

const PLAN_NAMES = ["Basic", "Standard", "Premium"];

export const SECTION_CATALOG: Partial<Record<SectionType, SectionDefinition>> = {
  hero: {
    type: "hero",
    label: "Hero",
    description: "Big opening banner with a headline, a button and an optional background image or video.",
    fields: [
      { key: "headline", label: "Headline", kind: "text" },
      { key: "subheadline", label: "Sub headline", kind: "textarea" },
      { key: "buttonText", label: "Button text", kind: "text" },
      {
        key: "bgType",
        label: "Background type",
        kind: "select",
        options: ["none", "image", "video"],
        heading: "Background",
      },
      {
        key: "bgImage",
        label: "Background image",
        kind: "image",
        hint: "Compressed to about 100 KB automatically.",
        showWhen: { key: "bgType", in: ["image"] },
      },
      {
        key: "bgVideo",
        label: "Background video",
        kind: "video",
        hint: "Maximum 20 seconds and 1 MB. Longer videos are trimmed and compressed automatically.",
        showWhen: { key: "bgType", in: ["video"] },
      },
      {
        key: "overlay",
        label: "Dark overlay (keeps the text readable)",
        kind: "select",
        options: ["none", "light", "medium", "dark"],
        showWhen: { key: "bgType", in: ["image", "video"] },
      },
    ],
    defaults: {
      headline: "Your headline here",
      subheadline: "Describe what you offer in one clear sentence.",
      buttonText: "Get Started",
      bgType: "none",
      bgImage: "",
      bgVideo: "",
      overlay: "medium",
    },
  },
  about: {
    type: "about",
    label: "About",
    description: "Tell your story with a short title and text.",
    fields: [
      { key: "title", label: "Title", kind: "text" },
      { key: "body", label: "Text", kind: "textarea" },
    ],
    defaults: { title: "About Us", body: "Write a short story about your business here." },
  },
  services: {
    type: "services",
    label: "Services",
    description: "Show up to 3 services in cards.",
    fields: [
      { key: "title", label: "Section title", kind: "text" },
      { key: "item1Title", label: "Service 1 title", kind: "text" },
      { key: "item1Text", label: "Service 1 text", kind: "textarea" },
      { key: "item2Title", label: "Service 2 title", kind: "text" },
      { key: "item2Text", label: "Service 2 text", kind: "textarea" },
      { key: "item3Title", label: "Service 3 title", kind: "text" },
      { key: "item3Text", label: "Service 3 text", kind: "textarea" },
    ],
    defaults: {
      title: "Our Services",
      item1Title: "Service One",
      item1Text: "Explain this service briefly.",
      item2Title: "Service Two",
      item2Text: "Explain this service briefly.",
      item3Title: "Service Three",
      item3Text: "Explain this service briefly.",
    },
  },
  gallery: {
    type: "gallery",
    label: "Gallery",
    description: "A photo grid with up to 6 images.",
    fields: [
      { key: "title", label: "Section title", kind: "text" },
      ...repeat(6, (n) => [
        { key: `img${n}`, label: `Image ${n}`, kind: "image" },
        { key: `alt${n}`, label: `Image ${n} description`, kind: "text" },
      ]),
    ],
    defaults: {
      title: "Our Gallery",
      ...defaultsFor(6, (n) => ({ [`img${n}`]: "", [`alt${n}`]: "" })),
    },
  },
  testimonials: {
    type: "testimonials",
    label: "Testimonials",
    description: "Customer reviews that build trust.",
    fields: [
      { key: "title", label: "Section title", kind: "text" },
      ...repeat(3, (n) => [
        { key: `t${n}Text`, label: `Review ${n}`, kind: "textarea" },
        { key: `t${n}Name`, label: `Customer ${n} name`, kind: "text" },
        { key: `t${n}Role`, label: `Customer ${n} role or city`, kind: "text" },
      ]),
    ],
    defaults: {
      title: "What Our Customers Say",
      ...defaultsFor(3, (n) => ({
        [`t${n}Text`]: "Write what your customer said about you.",
        [`t${n}Name`]: "Customer name",
        [`t${n}Role`]: "",
      })),
    },
  },
  pricing: {
    type: "pricing",
    label: "Pricing",
    description: "Up to 3 plans with a price and a list of features.",
    fields: [
      { key: "title", label: "Section title", kind: "text" },
      ...repeat(3, (n) => [
        { key: `plan${n}Name`, label: `Plan ${n} name`, kind: "text" },
        { key: `plan${n}Price`, label: `Plan ${n} price`, kind: "text" },
        { key: `plan${n}Features`, label: `Plan ${n} features (one per line)`, kind: "textarea" },
        { key: `plan${n}Button`, label: `Plan ${n} button text`, kind: "text" },
      ]),
    ],
    defaults: {
      title: "Our Pricing",
      ...defaultsFor(3, (n) => ({
        [`plan${n}Name`]: PLAN_NAMES[n - 1],
        [`plan${n}Price`]: "",
        [`plan${n}Features`]: "Feature one\nFeature two\nFeature three",
        [`plan${n}Button`]: "Choose plan",
      })),
    },
  },
  team: {
    type: "team",
    label: "Team",
    description: "Introduce up to 4 team members with photos.",
    fields: [
      { key: "title", label: "Section title", kind: "text" },
      ...repeat(4, (n) => [
        { key: `m${n}Name`, label: `Member ${n} name`, kind: "text" },
        { key: `m${n}Role`, label: `Member ${n} role`, kind: "text" },
        { key: `m${n}Photo`, label: `Member ${n} photo`, kind: "image" },
      ]),
    ],
    defaults: {
      title: "Meet Our Team",
      ...defaultsFor(4, (n) => ({ [`m${n}Name`]: "Team member", [`m${n}Role`]: "Role", [`m${n}Photo`]: "" })),
    },
  },
  faq: {
    type: "faq",
    label: "FAQ",
    description: "Answer the questions customers ask most.",
    fields: [
      { key: "title", label: "Section title", kind: "text" },
      { key: "q1", label: "Question 1", kind: "text" },
      { key: "a1", label: "Answer 1", kind: "textarea" },
      { key: "q2", label: "Question 2", kind: "text" },
      { key: "a2", label: "Answer 2", kind: "textarea" },
      { key: "q3", label: "Question 3", kind: "text" },
      { key: "a3", label: "Answer 3", kind: "textarea" },
    ],
    defaults: {
      title: "Frequently Asked Questions",
      q1: "What do you offer?",
      a1: "Write your answer here.",
      q2: "How can I contact you?",
      a2: "Write your answer here.",
      q3: "",
      a3: "",
    },
  },
  contact: {
    type: "contact",
    label: "Contact",
    description: "Your email address and phone number.",
    fields: [
      { key: "title", label: "Title", kind: "text" },
      { key: "email", label: "Email", kind: "text" },
      { key: "phone", label: "Phone", kind: "text" },
    ],
    defaults: { title: "Get In Touch", email: "", phone: "" },
  },
  custom: {
    type: "custom",
    label: "Blank section",
    description: "An empty section. Build it yourself with blocks: heading, text, image, button.",
    fields: [],
    defaults: {},
  },
};

export const ADDABLE_SECTION_TYPES: SectionType[] = [
  "hero",
  "about",
  "services",
  "gallery",
  "testimonials",
  "pricing",
  "team",
  "faq",
  "contact",
  "custom",
];

export const FONT_OPTIONS = ["Inter", "Arial", "Georgia", "Verdana", "Trebuchet MS", "Courier New"];

export function newId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createSection(type: SectionType): SiteSection {
  const definition = SECTION_CATALOG[type];
  return {
    id: newId(type),
    type,
    content: { ...(definition?.defaults ?? {}) },
  };
}

export function cloneSection(section: SiteSection): SiteSection {
  return {
    ...structuredClone(section),
    id: newId(section.type),
    blocks: section.blocks?.map((block) => ({ ...structuredClone(block), id: newId(block.type) })),
  };
}

export function getString(content: Record<string, SectionFieldValue>, key: string): string {
  const value = content[key];
  return typeof value === "string" ? value : "";
}

export function sectionSummary(section: SiteSection): string {
  const first = SECTION_CATALOG[section.type]?.fields[0];
  return first ? getString(section.content, first.key) : "";
}