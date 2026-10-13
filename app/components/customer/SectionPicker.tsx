// path: app/components/customer/SectionPicker.tsx
"use client";

import { X } from "lucide-react";
import type { SectionType } from "@/types/sites";
import { ADDABLE_SECTION_TYPES, SECTION_CATALOG } from "@/lib/services/site-sections";
import { SECTION_ICONS } from "@/app/components/customer/SectionIcons";

interface SectionPickerProps {
  onPick: (type: SectionType) => void;
  onClose: () => void;
}

export default function SectionPicker({ onPick, onClose }: SectionPickerProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-[#141414] border border-gray-800 rounded-3xl w-full max-w-3xl max-h-[92vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-xl font-bold">Add a section</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-2 rounded-lg hover:bg-white/10">
            <X size={20} />
          </button>
        </div>
        <p className="text-sm text-gray-400 mb-5">Choose what you want to add to your page. You can edit everything after.</p>

        <div className="grid sm:grid-cols-2 gap-3">
          {ADDABLE_SECTION_TYPES.map((type) => {
            const definition = SECTION_CATALOG[type];
            const Icon = SECTION_ICONS[type];
            if (!definition) return null;
            return (
              <button
                key={type}
                type="button"
                onClick={() => onPick(type)}
                className="flex items-start gap-4 text-left rounded-2xl border border-gray-800 p-4 hover:border-purple-500 hover:bg-purple-500/5 transition-all"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300">
                  <Icon size={20} />
                </span>
                <span>
                  <span className="block font-semibold">{definition.label}</span>
                  <span className="block text-xs text-gray-400 mt-1">{definition.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}