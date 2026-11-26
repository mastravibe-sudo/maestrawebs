// path: app/components/customer/editor/SectionNavigator.tsx
"use client";

import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import type { SiteSection } from "@/types/sites";
import { sectionTitle } from "@/lib/services/site-style";
import type { EditorActions } from "@/app/components/customer/editor/types";

interface SectionNavigatorProps {
  sections: SiteSection[];
  selectedId: string | null;
  actions: EditorActions;
  onAddSection: () => void;
}

const small = "h-7 w-7 flex items-center justify-center rounded-md text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/10 disabled:opacity-30";

export default function SectionNavigator({ sections, selectedId, actions, onAddSection }: SectionNavigatorProps) {
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onAddSection}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#8138F5] py-2 text-sm font-semibold text-white hover:bg-[#6d2fd6]"
      >
        <Plus size={16} />
        Add section
      </button>

      {sections.length === 0 && <p className="py-6 text-center text-sm text-[#A1A1AA]">No sections yet.</p>}

      {sections.map((section, index) => (
        <div
          key={section.id}
          className={`rounded-xl border px-2 py-2 ${
            selectedId === section.id ? "border-[#8138F5] bg-[#8138F5]/10" : "border-[#292932] bg-[#1C1C23]"
          }`}
        >
          <button
            type="button"
            onClick={() => actions.select(section.id)}
            className={`w-full truncate text-left text-sm font-medium ${section.hidden ? "text-[#71717A]" : ""}`}
          >
            {sectionTitle(section)}
            {section.hidden ? " (hidden)" : ""}
          </button>
          <div className="mt-1 flex items-center gap-0.5">
            <button type="button" aria-label="Move up" className={small} disabled={index === 0} onClick={() => actions.move(section.id, -1)}>
              <ArrowUp size={14} />
            </button>
            <button type="button" aria-label="Move down" className={small} disabled={index === sections.length - 1} onClick={() => actions.move(section.id, 1)}>
              <ArrowDown size={14} />
            </button>
            <button type="button" aria-label="Toggle visibility" className={small} onClick={() => actions.toggleHidden(section.id)}>
              {section.hidden ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
            <button type="button" aria-label="Duplicate" className={small} onClick={() => actions.duplicate(section.id)}>
              <Copy size={14} />
            </button>
            <button type="button" aria-label="Delete" className={`${small} hover:text-red-400`} onClick={() => actions.remove(section.id)}>
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}