// path: app/components/customer/editor/types.ts
import type { BlockType } from "@/types/sites";

export type SidebarTab = "sections" | "elements" | "layers" | "ai";

export interface EditorActions {
  select: (sectionId: string | null) => void;
  toggleHidden: (sectionId: string) => void;
  duplicate: (sectionId: string) => void;
  remove: (sectionId: string) => void;
  move: (sectionId: string, direction: -1 | 1) => void;
  /** Adds a block to the selected section. */
  addBlock: (type: BlockType) => void;
}