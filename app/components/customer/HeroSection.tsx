// path: app/components/customer/HeroSection.tsx
import type { SiteSection, SiteTheme } from "@/types/sites";
import { getString } from "@/lib/services/site-sections";
import { safeUrl } from "@/lib/services/site-blocks";

interface HeroSectionProps {
  section: SiteSection;
  theme: SiteTheme;
}

const OVERLAY: Record<string, number> = { none: 0, light: 0.25, medium: 0.45, dark: 0.65 };

function fontStack(name: string): string {
  return `"${name}", system-ui, sans-serif`;
}

export default function HeroSection({ section, theme }: HeroSectionProps) {
  const c = section.content;
  const bgType = getString(c, "bgType");
  const image = bgType === "image" ? safeUrl(getString(c, "bgImage")) : "";
  const video = bgType === "video" ? safeUrl(getString(c, "bgVideo")) : "";
  const hasMedia = Boolean(image || video);
  const overlay = OVERLAY[getString(c, "overlay") || "medium"] ?? 0.45;

  return (
    <section
      className="relative overflow-hidden px-6 @2xl:px-8 py-16 @2xl:py-28 text-center"
      style={hasMedia ? { color: "#ffffff" } : undefined}
    >
      {video && (
        <video
          key={video}
          src={video}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {image && <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      {hasMedia && <div className="absolute inset-0" style={{ backgroundColor: `rgba(0,0,0,${overlay})` }} />}

      <div className="relative">
        <h1 className="text-3xl @2xl:text-5xl font-bold mb-5" style={{ fontFamily: fontStack(theme.fontHeading) }}>
          {getString(c, "headline")}
        </h1>
        <p className="text-base @2xl:text-lg opacity-80 max-w-2xl mx-auto mb-8">{getString(c, "subheadline")}</p>
        {getString(c, "buttonText") && (
          <span
            className="inline-block px-8 py-3 rounded-full font-semibold text-white"
            style={{ backgroundColor: theme.primaryColor }}
          >
            {getString(c, "buttonText")}
          </span>
        )}
      </div>
    </section>
  );
}