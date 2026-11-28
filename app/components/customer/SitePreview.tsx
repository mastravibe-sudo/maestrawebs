// path: app/components/customer/SitePreview.tsx
import type { SiteBlock, SiteSection, SiteTheme } from "@/types/sites";
import { getString } from "@/lib/services/site-sections";
import { getBlockString, safeUrl } from "@/lib/services/site-blocks";
import { sectionCss } from "@/lib/services/site-style";
import { ensureReadableTheme, resolveSectionTheme, sectionBackground } from "@/lib/services/site-theme";
import ExtraSectionView from "@/app/components/customer/ExtraSections";
import HeroSection from "@/app/components/customer/HeroSection";

interface SitePreviewProps {
  siteName: string;
  theme: SiteTheme;
  sections: SiteSection[];
  editing?: boolean;
}

const ALIGN_CLASS: Record<string, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

const HEADING_SIZE_CLASS: Record<string, string> = {
  small: "text-xl",
  medium: "text-2xl @2xl:text-3xl",
  large: "text-3xl @2xl:text-5xl",
};

const SPACER_CLASS: Record<string, string> = {
  small: "h-6",
  medium: "h-12",
  large: "h-24",
};

const IMAGE_WIDTH_CLASS: Record<string, string> = {
  medium: "max-w-md mx-auto",
  full: "w-full",
};

function fontStack(name: string): string {
  return `"${name}", system-ui, sans-serif`;
}

interface BlockViewProps {
  block: SiteBlock;
  theme: SiteTheme;
  editing: boolean;
}

function BlockView({ block, theme, editing }: BlockViewProps) {
  const align = ALIGN_CLASS[getBlockString(block, "align")] ?? "text-left";

  if (block.type === "heading") {
    const size = HEADING_SIZE_CLASS[getBlockString(block, "size")] ?? HEADING_SIZE_CLASS.medium;
    return (
      <div className={align}>
        <h3 className={`font-bold ${size}`} style={{ fontFamily: fontStack(theme.fontHeading) }}>
          {getBlockString(block, "text")}
        </h3>
      </div>
    );
  }

  if (block.type === "text") {
    return <p className={`opacity-80 leading-relaxed whitespace-pre-line ${align}`}>{getBlockString(block, "text")}</p>;
  }

  if (block.type === "image") {
    const url = safeUrl(getBlockString(block, "url"));
    if (!url) {
      return editing ? (
        <div className="rounded-xl border-2 border-dashed py-10 text-center text-sm opacity-60" style={{ borderColor: `${theme.textColor}44` }}>
          Add an image in the editor
        </div>
      ) : null;
    }
    const width = IMAGE_WIDTH_CLASS[getBlockString(block, "width")] ?? IMAGE_WIDTH_CLASS.full;
    return <img src={url} alt={getBlockString(block, "alt")} className={`rounded-xl ${width}`} />;
  }

  if (block.type === "button") {
    const solid = getBlockString(block, "style") !== "outline";
    const buttonStyle = solid
      ? { backgroundColor: theme.primaryColor, color: "#ffffff" }
      : { border: `2px solid ${theme.primaryColor}`, color: theme.primaryColor };
    return (
      <div className={align}>
        <span className="inline-block px-8 py-3 rounded-full font-semibold" style={buttonStyle}>
          {getBlockString(block, "label")}
        </span>
      </div>
    );
  }

  if (block.type === "spacer") {
    return <div className={SPACER_CLASS[getBlockString(block, "height")] ?? SPACER_CLASS.medium} />;
  }

  return null;
}

interface SectionBlocksProps {
  section: SiteSection;
  theme: SiteTheme;
  editing: boolean;
}

function SectionBlocks({ section, theme, editing }: SectionBlocksProps) {
  const visible = (section.blocks ?? []).filter((block) => !block.hidden);
  if (visible.length === 0) return null;

  return (
    <div className={`px-6 @2xl:px-8 pb-12 max-w-3xl mx-auto space-y-4 ${section.type === "custom" ? "pt-12" : ""}`}>
      {visible.map((block) => (
        <BlockView key={block.id} block={block} theme={theme} editing={editing} />
      ))}
    </div>
  );
}

interface SectionViewProps {
  section: SiteSection;
  theme: SiteTheme;
}

function SectionView({ section, theme }: SectionViewProps) {
  const c = section.content;
  const headingFont = { fontFamily: fontStack(theme.fontHeading) };
  const border = { borderColor: `${theme.textColor}22` };

  if (section.type === "hero") {
    return <HeroSection section={section} theme={theme} />;
  }

  if (section.type === "about") {
    return (
      <section className="px-6 @2xl:px-8 py-12 @2xl:py-16 max-w-3xl mx-auto">
        <h2 className="text-2xl @2xl:text-3xl font-bold mb-4" style={{ ...headingFont, color: theme.secondaryColor }}>{getString(c, "title")}</h2>
        <p className="opacity-80 leading-relaxed whitespace-pre-line">{getString(c, "body")}</p>
      </section>
    );
  }

  if (section.type === "services") {
    const items = [1, 2, 3]
      .map((n) => ({ title: getString(c, `item${n}Title`), text: getString(c, `item${n}Text`) }))
      .filter((item) => item.title);
    return (
      <section className="px-6 @2xl:px-8 py-12 @2xl:py-16">
        <h2 className="text-2xl @2xl:text-3xl font-bold mb-8 text-center" style={{ ...headingFont, color: theme.secondaryColor }}>{getString(c, "title")}</h2>
        <div className="grid @2xl:grid-cols-3 gap-5">
          {items.map((item) => (
            <div key={item.title} className="rounded-2xl p-6 border" style={border}>
              <h3 className="font-semibold text-lg mb-2" style={{ color: theme.primaryColor }}>{item.title}</h3>
              <p className="opacity-80 text-sm">{item.text}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (section.type === "faq") {
    const items = [1, 2, 3]
      .map((n) => ({ q: getString(c, `q${n}`), a: getString(c, `a${n}`) }))
      .filter((item) => item.q);
    return (
      <section className="px-6 @2xl:px-8 py-12 @2xl:py-16 max-w-3xl mx-auto">
        <h2 className="text-2xl @2xl:text-3xl font-bold mb-6" style={{ ...headingFont, color: theme.secondaryColor }}>{getString(c, "title")}</h2>
        <div className="space-y-5">
          {items.map((item) => (
            <div key={item.q}>
              <p className="font-semibold">{item.q}</p>
              <p className="opacity-80 text-sm mt-1">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (section.type === "contact") {
    return (
      <section className="px-6 @2xl:px-8 py-12 @2xl:py-16 text-center">
        <h2 className="text-2xl @2xl:text-3xl font-bold mb-4" style={{ ...headingFont, color: theme.secondaryColor }}>{getString(c, "title")}</h2>
        {getString(c, "email") && <p className="opacity-80">{getString(c, "email")}</p>}
        {getString(c, "phone") && <p className="opacity-80">{getString(c, "phone")}</p>}
      </section>
    );
  }

  return <ExtraSectionView section={section} theme={theme} />;
}

export default function SitePreview({ siteName, theme: rawTheme, sections, editing = false }: SitePreviewProps) {
  const theme = ensureReadableTheme(rawTheme);
  const visibleSections = sections.filter((section) => !section.hidden);

  return (
    <div
      className="@container"
      style={{ backgroundColor: theme.backgroundColor, color: theme.textColor, fontFamily: fontStack(theme.fontBody) }}
    >
      <div className="flex items-center justify-between px-6 @2xl:px-8 py-5 border-b" style={{ borderColor: `${theme.textColor}22` }}>
        <span className="text-xl font-bold" style={{ fontFamily: fontStack(theme.fontHeading), color: theme.primaryColor }}>
          {siteName}
        </span>
      </div>

      {visibleSections.length === 0 && editing && (
        <p className="px-8 py-24 text-center text-sm opacity-60">This page has no visible sections yet.</p>
      )}

      {visibleSections.map((section) => {
        const sectionTheme = resolveSectionTheme(theme, section.style);
        const background = sectionBackground(section.style);

        return (
          <div
            key={section.id}
            style={{ ...(background ? { background } : {}), color: sectionTheme.textColor, ...sectionCss(section.style) }}
          >
            <SectionView section={section} theme={sectionTheme} />
            {section.type === "custom" && (section.blocks ?? []).length === 0 && editing && (
              <p className="px-8 py-12 text-center text-sm opacity-60">Blank section. Add blocks from the left panel.</p>
            )}
            <SectionBlocks section={section} theme={sectionTheme} editing={editing} />
          </div>
        );
      })}
    </div>
  );
}