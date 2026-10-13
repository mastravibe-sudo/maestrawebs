// path: app/components/customer/ThemePanel.tsx
"use client";

import { Plus, Trash2 } from "lucide-react";
import type { ExtraColor, SiteTheme } from "@/types/sites";
import { FONT_OPTIONS } from "@/lib/services/site-sections";
import {
  MAX_EXTRA_COLORS,
  THEME_COLOR_FIELDS,
  THEME_PRESETS,
  themePalette,
  type ThemeColorKey,
  type ThemeFontKey,
  type ThemePreset,
} from "@/lib/services/site-theme";
import ColorPicker from "@/app/components/customer/ColorPicker";
import FieldInput from "@/app/components/customer/FieldInput";

interface ThemePanelProps {
  name: string;
  theme: SiteTheme;
  onName: (value: string) => void;
  onColor: (key: ThemeColorKey, value: string) => void;
  onFont: (key: ThemeFontKey, value: string) => void;
  onPreset: (preset: ThemePreset) => void;
  onAddExtra: () => void;
  onChangeExtra: (id: string, patch: Partial<Omit<ExtraColor, "id">>) => void;
  onRemoveExtra: (id: string) => void;
}

const CARD = "bg-[#1a1a1a] border border-gray-800 rounded-2xl p-5";

export default function ThemePanel({
  name,
  theme,
  onName,
  onColor,
  onFont,
  onPreset,
  onAddExtra,
  onChangeExtra,
  onRemoveExtra,
}: ThemePanelProps) {
  const extras = theme.palette ?? [];
  const palette = themePalette(theme);

  return (
    <div className="space-y-5">
      <div className={CARD}>
        <h3 className="text-lg font-bold mb-3">Site name</h3>
        <input
          type="text"
          className="w-full bg-[#111111] p-3 rounded-xl border border-gray-700 focus:border-purple-500 outline-none"
          value={name}
          onChange={(e) => onName(e.target.value)}
        />
      </div>

      <div className={CARD}>
        <h3 className="text-lg font-bold mb-1">Ready palettes</h3>
        <p className="text-xs text-gray-500 mb-4">One click changes the 4 main colors. You can fine-tune them below.</p>
        <div className="grid grid-cols-2 gap-3">
                    {THEME_PRESETS.map((preset) => {
            const active = THEME_COLOR_FIELDS.every(
              (field) => theme[field.key].toLowerCase() === preset.colors[field.key]
            );
            return (
              <button
                key={preset.name}
                type="button"
                onClick={() => onPreset(preset)}
                className={`text-left rounded-xl p-3 border transition-all ${
                  active ? "border-purple-500 bg-purple-500/10" : "border-gray-800 hover:border-gray-600"
                }`}
              >
                <div className="flex rounded-lg overflow-hidden h-8 mb-2">
                  {THEME_COLOR_FIELDS.map((field) => (
                    <span key={field.key} className="flex-1" style={{ backgroundColor: preset.colors[field.key] }} />
                  ))}
                </div>
                <span className="text-sm">{preset.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={CARD}>
        <h3 className="text-lg font-bold mb-4">Main colors</h3>
        <div className="space-y-5">
          {THEME_COLOR_FIELDS.map((field) => (
            <ColorPicker
              key={field.key}
              label={field.label}
              value={theme[field.key]}
              onChange={(value) => onColor(field.key, value)}
            />
          ))}
        </div>
      </div>

      <div className={CARD}>
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-lg font-bold">Extra colors</h3>
          <button
            type="button"
            onClick={onAddExtra}
            disabled={extras.length >= MAX_EXTRA_COLORS}
            className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm bg-white/10 hover:bg-white/20 disabled:opacity-40"
          >
            <Plus size={14} />
            Add color
          </button>
        </div>
        <p className="text-xs text-gray-500 mb-4">
          Add your own colors and use them in any section from the Section colors panel.
        </p>

        {extras.length === 0 && <p className="text-sm text-gray-500">No extra colors yet.</p>}

        <div className="space-y-5">
          {extras.map((color) => (
            <div key={color.id} className="rounded-xl border border-gray-800 p-3">
              <div className="flex items-center gap-2 mb-3">
                <input
                  type="text"
                  value={color.name}
                  onChange={(e) => onChangeExtra(color.id, { name: e.target.value })}
                  className="flex-1 min-w-0 bg-[#111111] p-2.5 rounded-xl border border-gray-700 focus:border-purple-500 outline-none text-sm"
                />
                <button
                  type="button"
                  title="Remove color"
                  aria-label="Remove color"
                  onClick={() => onRemoveExtra(color.id)}
                  className="p-2 rounded-lg text-red-400 hover:bg-red-500/20"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <ColorPicker
                label="Color and shades"
                value={color.value}
                onChange={(value) => onChangeExtra(color.id, { value })}
              />
            </div>
          ))}
        </div>
      </div>

      <div className={CARD}>
        <h3 className="text-lg font-bold mb-4">Fonts</h3>
        <div className="grid grid-cols-2 gap-4">
          <FieldInput
            field={{ key: "fontHeading", label: "Heading", kind: "select", options: FONT_OPTIONS }}
            value={theme.fontHeading}
            onChange={(value) => onFont("fontHeading", value)}
          />
          <FieldInput
            field={{ key: "fontBody", label: "Body", kind: "select", options: FONT_OPTIONS }}
            value={theme.fontBody}
            onChange={(value) => onFont("fontBody", value)}
          />
        </div>
      </div>

      <p className="text-xs text-gray-600 px-1">All colors in your palette: {palette.length}</p>
    </div>
  );
}