// path: scripts/preset-contrast.mjs  (run: node --experimental-strip-types scripts/preset-contrast.mjs)
import { DESIGN_PRESETS } from "../lib/services/design-presets.ts";

const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = (h) => { const [r, g, b] = hex(h); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mix = (a, b) => { const [r1, g1, b1] = hex(a), [r2, g2, b2] = hex(b); const h = (v) => Math.round(v).toString(16).padStart(2, "0"); return "#" + h((r1 + r2) / 2) + h((g1 + g2) / 2) + h((b1 + b2) / 2); };
const readableOn = (bg) => (cr("#ffffff", bg) >= cr("#111111", bg) ? "#ffffff" : "#111111");

let bad = 0;
for (const p of DESIGN_PRESETS) {
  const themeChecks = [
    ["header primary vs page bg (>=3)", cr(p.theme.primaryColor, p.theme.backgroundColor), 3],
    ["page text vs page bg (>=4.5)", cr(p.theme.textColor, p.theme.backgroundColor), 4.5],
    ["page title vs page bg (>=3)", cr(p.theme.secondaryColor, p.theme.backgroundColor), 3],
  ];
  for (const [name, value, min] of themeChecks) {
    const ok = value >= min; if (!ok) bad++;
    console.log((ok ? "OK  " : "FAIL") + ` ${p.id.padEnd(20)} theme    ${name}: ${value.toFixed(1)}`);
  }
  for (const [section, s] of [["hero", p.hero], ["base", p.base], ["alt", p.alt], ["contact", p.contact]]) {
    const edges = [s.background, s.backgroundTo].filter(Boolean);
    const backdrop = edges.length === 2 ? mix(edges[0], edges[1]) : edges[0];
    const text = s.textColor ?? readableOn(backdrop);
    let title = s.titleColor ?? p.theme.secondaryColor;
    if (!s.titleColor && Math.min(...edges.map((e) => cr(title, e))) < 3) title = readableOn(backdrop);
    const accent = s.accentColor ?? p.theme.primaryColor;
    const worst = (c) => Math.min(...edges.map((e) => cr(c, e)));
    const btnLabel = readableOn(accent);
    const rows = [
      ["text >=4.5", worst(text), 4.5],
      ["title >=3", worst(title), 3],
      ["button vs bg >=3", worst(accent), 3],
      ["button label >=4.5", cr(btnLabel, accent), 4.5],
    ];
    const failed = rows.filter((r) => r[1] < r[2]);
    if (failed.length) bad++;
    console.log((failed.length ? "FAIL" : "OK  ") + ` ${p.id.padEnd(20)} ${section.padEnd(8)} ` + rows.map((r) => `${r[0].split(" ")[0]} ${r[1].toFixed(1)}`).join("  ") + `  [button label ${btnLabel === "#ffffff" ? "white" : "dark"}]`);
  }
}
console.log("failures:", bad);