// path: app/components/customer/ExtraSections.tsx
import type { SiteSection, SiteTheme } from "@/types/sites";
import { getString } from "@/lib/services/site-sections";
import { safeUrl } from "@/lib/services/site-blocks";

interface ExtraSectionViewProps {
  section: SiteSection;
  theme: SiteTheme;
}

function fontStack(name: string): string {
  return `"${name}", system-ui, sans-serif`;
}

export default function ExtraSectionView({ section, theme }: ExtraSectionViewProps) {
  const c = section.content;
  const headingFont = { fontFamily: fontStack(theme.fontHeading) };
  const titleStyle = { ...headingFont, color: theme.secondaryColor };
  const border = { borderColor: `${theme.textColor}22` };
  const wrap = "px-6 @2xl:px-8 py-12 @2xl:py-16";
  const titleClass = "text-2xl @2xl:text-3xl font-bold mb-8 text-center";

  if (section.type === "gallery") {
    const images = [1, 2, 3, 4, 5, 6]
      .map((n) => ({ url: safeUrl(getString(c, `img${n}`)), alt: getString(c, `alt${n}`), n }))
      .filter((image) => image.url);
    return (
      <section className={wrap}>
        <h2 className={titleClass} style={titleStyle}>{getString(c, "title")}</h2>
        {images.length === 0 ? (
          <p className="text-center text-sm opacity-60">Add image URLs to show your gallery.</p>
        ) : (
          <div className="grid grid-cols-2 @2xl:grid-cols-3 gap-3">
            {images.map((image) => (
              <img key={image.n} src={image.url} alt={image.alt} className="w-full aspect-square object-cover rounded-xl" />
            ))}
          </div>
        )}
      </section>
    );
  }

  if (section.type === "testimonials") {
    const items = [1, 2, 3]
      .map((n) => ({
        n,
        text: getString(c, `t${n}Text`),
        name: getString(c, `t${n}Name`),
        role: getString(c, `t${n}Role`),
      }))
      .filter((item) => item.text);
    return (
      <section className={wrap}>
        <h2 className={titleClass} style={titleStyle}>{getString(c, "title")}</h2>
        <div className="grid @2xl:grid-cols-3 gap-5">
          {items.map((item) => (
            <div key={item.n} className="rounded-2xl p-6 border" style={border}>
              <p className="opacity-90 italic mb-4">&ldquo;{item.text}&rdquo;</p>
              <p className="font-semibold" style={{ color: theme.primaryColor }}>{item.name}</p>
              {item.role && <p className="text-sm opacity-60">{item.role}</p>}
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (section.type === "pricing") {
    const plans = [1, 2, 3]
      .map((n) => ({
        n,
        name: getString(c, `plan${n}Name`),
        price: getString(c, `plan${n}Price`),
        features: getString(c, `plan${n}Features`).split("\n").map((f) => f.trim()).filter(Boolean),
        button: getString(c, `plan${n}Button`),
      }))
      .filter((plan) => plan.name);
    return (
      <section className={wrap}>
        <h2 className={titleClass} style={titleStyle}>{getString(c, "title")}</h2>
        <div className="grid @2xl:grid-cols-3 gap-5">
          {plans.map((plan) => (
            <div key={plan.n} className="rounded-2xl p-6 border text-center" style={border}>
              <h3 className="font-semibold text-lg" style={{ color: theme.primaryColor }}>{plan.name}</h3>
              {plan.price && <p className="text-3xl font-bold my-3" style={headingFont}>{plan.price}</p>}
              <ul className="space-y-2 text-sm opacity-80 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index}>{feature}</li>
                ))}
              </ul>
              {plan.button && (
                <span className="inline-block px-6 py-2 rounded-full font-semibold text-white" style={{ backgroundColor: theme.primaryColor }}>
                  {plan.button}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (section.type === "team") {
    const members = [1, 2, 3, 4]
      .map((n) => ({
        n,
        name: getString(c, `m${n}Name`),
        role: getString(c, `m${n}Role`),
        photo: safeUrl(getString(c, `m${n}Photo`)),
      }))
      .filter((member) => member.name);
    return (
      <section className={wrap}>
        <h2 className={titleClass} style={titleStyle}>{getString(c, "title")}</h2>
        <div className="grid grid-cols-2 @2xl:grid-cols-4 gap-5">
          {members.map((member) => (
            <div key={member.n} className="text-center">
              {member.photo ? (
                <img src={member.photo} alt={member.name} className="w-24 h-24 rounded-full object-cover mx-auto mb-3" />
              ) : (
                <div
                  className="w-24 h-24 rounded-full mx-auto mb-3 flex items-center justify-center text-3xl font-bold text-white"
                  style={{ backgroundColor: theme.primaryColor }}
                >
                  {member.name.charAt(0).toUpperCase()}
                </div>
              )}
              <p className="font-semibold">{member.name}</p>
              <p className="text-sm opacity-60">{member.role}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return null;
}