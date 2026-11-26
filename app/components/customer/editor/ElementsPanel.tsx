// path: app/components/customer/editor/ElementsPanel.tsx
"use client";

import { BLOCK_CATALOG, BLOCK_TYPES } from "@/lib/services/site-blocks";
import type { EditorActions } from "@/app/components/customer/editor/types";

interface ElementsPanelProps {
  hasSelection: boolean;
  actions: EditorActions;
}

export default function ElementsPanel({ hasSelection, actions }: ElementsPanelProps) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-[#A1A1AA]">
        {hasSelection ? "Click an element to add it to the selected section." : "Select a section first, then add elements to it."}
      </p>
      <div className="grid grid-cols-2 gap-2">
        {BLOCK_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            disabled={!hasSelection}
            onClick={() => actions.addBlock(type)}
            className="rounded-xl border border-[#292932] bg-[#1C1C23] py-4 text-sm font-medium hover:border-[#8138F5] disabled:opacity-40 disabled:hover:border-[#292932]"
          >
            {BLOCK_CATALOG[type].label}
          </button>
        ))}
      </div>
    </div>
  );
}