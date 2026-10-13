// path: app/components/customer/ColorPicker.tsx
"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { normalizeHex, shadesOf } from "@/lib/utils/color";
import type { PaletteSwatch } from "@/lib/services/site-theme";

interface ColorPickerProps {
  label: string;
  value: string | undefined;
  fallback?: string;
  palette?: PaletteSwatch[];
  onChange: (value: string) => void;
  onClear?: () => void;
}

export default function ColorPicker({ label, value, fallback, palette, onChange, onClear }: ColorPickerProps) {
  const [draft, setDraft] = useState<string | null>(null);

  const normalized = normalizeHex(value);
  const display = normalized ?? normalizeHex(fallback) ?? "#000000";
  const shades = shadesOf(display);

  const handleText = (text: string) => {
    setDraft(text);
    const hex = normalizeHex(text);
    if (hex) onChange(hex);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-gray-400">{label}</span>
        {onClear && normalized && (
          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-white"
          >
            <X size={12} />
            Reset
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="color"
          value={display}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-12 rounded-lg bg-transparent cursor-pointer border border-gray-700"
        />
        <input
          type="text"
          maxLength={7}
          value={draft ?? normalized ?? ""}
          placeholder={normalized ? "" : "Theme default"}
          onChange={(e) => handleText(e.target.value)}
          onBlur={() => setDraft(null)}
          className="flex-1 min-w-0 bg-[#111111] p-2.5 rounded-xl border border-gray-700 focus:border-purple-500 outline-none text-sm font-mono"
        />
      </div>

      {palette && palette.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {palette.map((swatch, index) => (
            <button
              key={`${swatch.label}-${index}`}
              type="button"
              title={swatch.label}
              onClick={() => onChange(swatch.value)}
              style={{ backgroundColor: swatch.value }}
              className="h-6 w-6 rounded-full border border-white/20"
            />
          ))}
        </div>
      )}

      <div className="flex mt-2 rounded-lg overflow-hidden border border-gray-700">
        {shades.map((shade, index) => (
          <button
            key={index}
            type="button"
            title={shade}
            onClick={() => onChange(shade)}
            style={{ backgroundColor: shade }}
            className="h-6 flex-1"
          />
        ))}
      </div>
    </div>
  );
}