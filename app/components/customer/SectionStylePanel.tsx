// path: app/components/customer/SectionStylePanel.tsx
"use client";

import type { SectionStyle, SiteTheme } from "@/types/sites";
import type { PaletteSwatch } from "@/lib/services/site-theme";
import ColorPicker from "@/app/components/customer/ColorPicker";

interface SectionStylePanelProps {
  style: SectionStyle | undefined;
  theme: SiteTheme;
  palette: PaletteSwatch[];
  onChange: (key: keyof SectionStyle, value: string) => void;
  onReset: () => void;
}

export default function SectionStylePanel({ style, theme, palette, onChange, onReset }: SectionStylePanelProps) {
  const active = Boolean(style && Object.keys(style).length > 0);

  return (
    <div className="space-y-5">
      <p className="text-xs text-gray-500">
        These colors apply only to this section. Leave a color empty to use the site colors.
      </p>

      <ColorPicker
        label="Background"
        value={style?.background}
        fallback={theme.backgroundColor}
        palette={palette}
        onChange={(value) => onChange("background", value)}
        onClear={() => {
          onChange("background", "");
          onChange("backgroundTo", "");
        }}
      />

      {style?.background && (
        <ColorPicker
          label="Gradient end color (optional)"
          value={style.backgroundTo}
          fallback={style.background}
          palette={palette}
          onChange={(value) => onChange("backgroundTo", value)}
          onClear={() => onChange("backgroundTo", "")}
        />
      )}

      <ColorPicker
        label="Title color"
        value={style?.titleColor}
        fallback={theme.secondaryColor}
        palette={palette}
        onChange={(value) => onChange("titleColor", value)}
        onClear={() => onChange("titleColor", "")}
      />

      <ColorPicker
        label="Text color"
        value={style?.textColor}
        fallback={theme.textColor}
        palette={palette}
        onChange={(value) => onChange("textColor", value)}
        onClear={() => onChange("textColor", "")}
      />

      <ColorPicker
        label="Accent color (buttons, card titles)"
        value={style?.accentColor}
        fallback={theme.primaryColor}
        palette={palette}
        onChange={(value) => onChange("accentColor", value)}
        onClear={() => onChange("accentColor", "")}
      />

      <p className="text-xs text-gray-500">
        If you pick a background and leave the text color empty, readable text is chosen automatically.
      </p>

      {active && (
        <button
          type="button"
          onClick={onReset}
          className="px-4 py-2 rounded-lg text-sm bg-white/10 hover:bg-white/20"
        >
          Reset all section colors
        </button>
      )}
    </div>
  );
}