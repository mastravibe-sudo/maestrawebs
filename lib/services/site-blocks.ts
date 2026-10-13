// path: lib/services/site-blocks.ts
import type { BlockType, SiteBlock } from "@/types/sites";
import { newId, type EditorField } from "@/lib/services/site-sections";

export interface BlockDefinition {
  type: BlockType;
  label: string;
  fields: EditorField[];
  defaults: Record<string, string>;
}

const ALIGN_OPTIONS = ["left", "center", "right"];

export const BLOCK_CATALOG: Record<BlockType, BlockDefinition> = {
  heading: {
    type: "heading",
    label: "Heading",
    fields: [
      { key: "text", label: "Text", kind: "text" },
      { key: "size", label: "Size", kind: "select", options: ["small", "medium", "large"] },
      { key: "align", label: "Alignment", kind: "select", options: ALIGN_OPTIONS },
    ],
    defaults: { text: "New heading", size: "medium", align: "left" },
  },
  text: {
    type: "text",
    label: "Text",
    fields: [
      { key: "text", label: "Text", kind: "textarea" },
      { key: "align", label: "Alignment", kind: "select", options: ALIGN_OPTIONS },
    ],
    defaults: { text: "Write your text here.", align: "left" },
  },
  image: {
    type: "image",
    label: "Image",
    fields: [
            { key: "url", label: "Image", kind: "image" },
      { key: "alt", label: "Description (alt text)", kind: "text" },
      { key: "width", label: "Width", kind: "select", options: ["medium", "full"] },
    ],
    defaults: { url: "", alt: "", width: "full" },
  },
  button: {
    type: "button",
    label: "Button",
    fields: [
      { key: "label", label: "Button text", kind: "text" },
      { key: "link", label: "Link (https://..., /page or #section)", kind: "text" },
      { key: "style", label: "Style", kind: "select", options: ["solid", "outline"] },
      { key: "align", label: "Alignment", kind: "select", options: ALIGN_OPTIONS },
    ],
    defaults: { label: "Click here", link: "#", style: "solid", align: "left" },
  },
  spacer: {
    type: "spacer",
    label: "Spacer",
    fields: [{ key: "height", label: "Height", kind: "select", options: ["small", "medium", "large"] }],
    defaults: { height: "medium" },
  },
};

export const BLOCK_TYPES: BlockType[] = ["heading", "text", "image", "button", "spacer"];

export function createBlock(type: BlockType): SiteBlock {
  return {
    id: newId(type),
    type,
    content: { ...BLOCK_CATALOG[type].defaults },
  };
}

export function cloneBlock(block: SiteBlock): SiteBlock {
  return { ...structuredClone(block), id: newId(block.type) };
}

export function getBlockString(block: SiteBlock, key: string): string {
  return block.content[key] ?? "";
}

export function safeUrl(value: string): string {
  const trimmed = value.trim();
  return /^(https?:\/\/|\/|#|mailto:|tel:)/i.test(trimmed) ? trimmed : "";
}

export function blockSummary(block: SiteBlock): string {
  switch (block.type) {
    case "heading":
    case "text":
      return getBlockString(block, "text");
    case "image":
      return getBlockString(block, "url");
    case "button":
      return getBlockString(block, "label");
    case "spacer":
      return getBlockString(block, "height");
    default:
      return "";
  }
}