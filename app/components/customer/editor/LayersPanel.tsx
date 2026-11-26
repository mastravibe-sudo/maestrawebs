// path: app/components/customer/editor/LayersPanel.tsx
"use client";

import type { SiteSection } from "@/types/sites";
import { sectionTitle } from "@/lib/services/site-style";
import { BLOCK_CATALOG, blockSummary } from "@/lib/services/site-blocks";
import type { EditorActions } from "@/app/components/customer/editor/types";

interface LayersPanelProps {
  pageName: string;
  sections: SiteSection[];
  selectedId: string | null;
  actions: EditorActions;
}

export default function LayersPanel({ pageName, sections, selectedId, actions }: LayersPanelProps) {
  return (
    <div className="space-y-1 text-sm">
      <p className="px-2 pb-1 text-xs uppercase tracking-wide text-[#71717A]">{pageName}</p>
      {sections.map((section) => (
        <div key={section.id}>
          <button
            type="button"
            onClick={() => actions.select(section.id)}
            className={`w-full truncate rounded-lg px-2 py-1.5 text-left ${
              selectedId === section.id ? "bg-[#8138F5]/20 text-[#A78BFA]" : "hover:bg-white/5"
            } ${section.hidden ? "text-[#71717A]" : ""}`}
          >
            {sectionTitle(section)}
          </button>
          {(section.blocks ?? []).map((block) => (
            <button
              key={block.id}
              type="button"
              onClick={() => actions.select(section.id)}
              className="block w-full truncate rounded-lg py-1 pl-6 pr-2 text-left text-xs text-[#A1A1AA] hover:bg-white/5"
            >
              {BLOCK_CATALOG[block.type].label}: {blockSummary(block) || "empty"}
            </button>
          ))}
        </div>
      ))}
      {sections.length === 0 && <p className="px-2 py-4 text-[#A1A1AA]">Nothing on this page yet.</p>}
    </div>
  );
}