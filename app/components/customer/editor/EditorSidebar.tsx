// path: app/components/customer/editor/EditorSidebar.tsx
"use client";

import { LayoutGrid, Layers, Puzzle, Sparkles, type LucideIcon } from "lucide-react";
import type { SiteSection } from "@/types/sites";
import type { EditorState } from "@/app/components/customer/useEditorHistory";
import type { EditorActions, SidebarTab } from "@/app/components/customer/editor/types";
import type { AiAssistant } from "@/app/components/customer/editor/useAiAssistant";
import SectionNavigator from "@/app/components/customer/editor/SectionNavigator";
import ElementsPanel from "@/app/components/customer/editor/ElementsPanel";
import LayersPanel from "@/app/components/customer/editor/LayersPanel";
import AiPanel from "@/app/components/customer/editor/AiPanel";

interface EditorSidebarProps {
  tab: SidebarTab;
  onTab: (tab: SidebarTab) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pageName: string;
  sections: SiteSection[];
  selectedId: string | null;
  actions: EditorActions;
  onAddSection: () => void;
  ai: AiAssistant;
  editorState: EditorState;
}

const TABS: Array<{ key: SidebarTab; label: string; Icon: LucideIcon }> = [
  { key: "sections", label: "Sections", Icon: LayoutGrid },
  { key: "elements", label: "Elements", Icon: Puzzle },
  { key: "layers", label: "Layers", Icon: Layers },
  { key: "ai", label: "AI Assistant", Icon: Sparkles },
];

export default function EditorSidebar(props: EditorSidebarProps) {
  const { tab, onTab, open, onOpenChange, pageName, sections, selectedId, actions, onAddSection, ai, editorState } =
    props;
  const current = TABS.find((item) => item.key === tab) ?? TABS[0];

  return (
    <aside
      className={`${open ? "flex" : "hidden lg:flex"} fixed top-14 bottom-0 left-0 z-40 lg:static lg:z-auto shrink-0`}
    >
      <div className="w-14 border-r border-[#292932] bg-[#101014] flex flex-col items-center gap-1 py-3">
        {TABS.map(({ key, label, Icon }) => {
          const active = open && tab === key;
          return (
            <button
              key={key}
              type="button"
              title={label}
              aria-label={label}
              onClick={() => {
                if (active) {
                  onOpenChange(false);
                } else {
                  onTab(key);
                  onOpenChange(true);
                }
              }}
              className={`h-10 w-10 flex items-center justify-center rounded-xl transition-colors ${
                active ? "bg-[#8138F5]/20 text-[#A78BFA]" : "text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/5"
              }`}
            >
              <Icon size={20} />
            </button>
          );
        })}
      </div>

      {open && (
        <div
          className={`${tab === "ai" ? "w-[340px]" : "w-[280px]"} max-w-[calc(100vw-3.5rem)] border-r border-[#292932] bg-[#15151A] flex flex-col min-h-0`}
        >
          <div className="px-4 py-3 border-b border-[#292932] text-sm font-semibold">{current.label}</div>
          <div className="flex-1 min-h-0 overflow-y-auto p-3">
            {tab === "sections" && (
              <SectionNavigator
                sections={sections}
                selectedId={selectedId}
                actions={actions}
                onAddSection={onAddSection}
              />
            )}
            {tab === "elements" && <ElementsPanel hasSelection={selectedId !== null} actions={actions} />}
            {tab === "layers" && (
              <LayersPanel pageName={pageName} sections={sections} selectedId={selectedId} actions={actions} />
            )}
            {tab === "ai" && <AiPanel ai={ai} editorState={editorState} />}
          </div>
        </div>
      )}
    </aside>
  );
}