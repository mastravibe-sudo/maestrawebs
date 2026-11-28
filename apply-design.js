const fs = require('fs');
function patch(file, edits) {
  let s = fs.readFileSync(file, 'utf8');
  const crlf = s.includes('\r\n');
  s = s.replace(/\r\n/g, '\n');
  for (const [a, b] of edits) {
    if (s.includes(b)) continue;
    if (!s.includes(a)) throw new Error(file + ' : not found : ' + a.slice(0, 70));
    s = s.replace(a, () => b);
  }
  fs.writeFileSync(file, crlf ? s.replace(/\n/g, '\r\n') : s);
}
const L = (...x) => x.join('\n');

// ---------- types: theme remembers the preset ----------
patch('types/sites.ts', [
  ['  palette?: ExtraColor[];\n}', L('  palette?: ExtraColor[];','  /** Id of the design preset applied by the AI. Used to style newly added sections the same way. */','  preset?: string;','}')],
]);

// ---------- renderer: titles and text can never be unreadable ----------
patch('lib/services/site-theme.ts', [
  [L('/** Returns the theme a single section should use, including its own color overrides. */',
     'export function resolveSectionTheme(theme: SiteTheme, style: SectionStyle | undefined): SiteTheme {',
     '  if (!style) return theme;'),
   L('/**',
     ' * Makes sure titles and body text can be read on the page background.',
     ' * A pale title on a pale page (or the reverse) is corrected instead of shown unreadable.',
     ' */',
     'export function ensureReadableTheme(theme: SiteTheme): SiteTheme {',
     '  const bg = normalizeHex(theme.backgroundColor);',
     '  if (!bg) return theme;',
     '',
     '  let textColor = theme.textColor;',
     '  const text = normalizeHex(textColor);',
     '  if (!text || contrastRatio(text, bg) < 4) textColor = readableOn(bg);',
     '',
     '  let secondaryColor = theme.secondaryColor;',
     '  const secondary = normalizeHex(secondaryColor);',
     '  if (!secondary || contrastRatio(secondary, bg) < 3) {',
     '    const primary = normalizeHex(theme.primaryColor);',
     '    secondaryColor = primary && contrastRatio(primary, bg) >= 3 ? primary : readableOn(bg);',
     '  }',
     '',
     '  return textColor === theme.textColor && secondaryColor === theme.secondaryColor ? theme : { ...theme, textColor, secondaryColor };',
     '}',
     '',
     '/** Returns the theme a single section should use, including its own color overrides. */',
     'export function resolveSectionTheme(rawTheme: SiteTheme, style: SectionStyle | undefined): SiteTheme {',
     '  const theme = ensureReadableTheme(rawTheme);',
     '  if (!style) return theme;')],
]);
patch('app/components/customer/SitePreview.tsx', [
  ['import { resolveSectionTheme', 'import { ensureReadableTheme, resolveSectionTheme'],
  [L('export default function SitePreview({ siteName, theme, sections, editing = false }: SitePreviewProps) {'),
   L('export default function SitePreview({ siteName, theme: rawTheme, sections, editing = false }: SitePreviewProps) {','  const theme = ensureReadableTheme(rawTheme);')],
]);

// ---------- AI: apply_preset action ----------
patch('lib/services/ai-actions.ts', [
  ['import { MAX_PAGES, createPage,', 'import { applyPresetTheme, applyPresetToPages, getPreset } from "@/lib/services/design-presets";\nimport { MAX_PAGES, createPage,'],
  ['  | { type: "remove_page"; slug: string };', '  | { type: "remove_page"; slug: string }\n  | { type: "apply_preset"; presetId: string };'],
  ['      case "add_page": {\n        const title = str(item.title, 40);',
   L('      case "apply_preset": {',
     '        const presetId = typeof item.presetId === "string" ? item.presetId : "";',
     '        if (getPreset(presetId) && !out.some((a) => a.type === "apply_preset")) out.push({ type: "apply_preset", presetId });',
     '        break;',
     '      }',
     '      case "add_page": {',
     '        const title = str(item.title, 40);')],
  ['    case "add_page": {\n      if (state.pages.length >= MAX_PAGES) return state;',
   L('    case "apply_preset":','      return state; // applied once, after all other actions (see applyAiActions)','    case "add_page": {','      if (state.pages.length >= MAX_PAGES) return state;')],
  [L('export function applyAiActions(state: EditorState, actions: AiAction[], activeSlug: string): EditorState {','  return actions.reduce((current, action) => applyOne(current, action, activeSlug), state);','}'),
   L('export function applyAiActions(state: EditorState, actions: AiAction[], activeSlug: string): EditorState {',
     '  const presetAction = actions.find((a) => a.type === "apply_preset");',
     '  const rest = actions.filter((a) => a.type !== "apply_preset");',
     '  const next = rest.reduce((current, action) => applyOne(current, action, activeSlug), state);',
     '',
     '  // A fresh preset restyles everything. An earlier preset only styles sections that have no style yet,',
     '  // so sections added later match the rest of the site.',
     '  const presetId = presetAction && presetAction.type === "apply_preset" ? presetAction.presetId : next.theme.preset;',
     '  const preset = presetId ? getPreset(presetId) : undefined;',
     '  if (!preset) return next;',
     '  const fresh = Boolean(presetAction);',
     '  return {',
     '    ...next,',
     '    theme: fresh ? applyPresetTheme(next.theme, preset) : next.theme,',
     '    pages: applyPresetToPages(next.pages, preset, !fresh),',
     '  };',
     '}')],
  ['    case "remove_page":\n      return `Delete the page',
   L('    case "apply_preset":','      return `Apply the "${getPreset(action.presetId)?.label ?? action.presetId}" design (colors, fonts and section backgrounds)`;','    case "remove_page":','      return `Delete the page')],
]);

// ---------- prompt ----------
patch('lib/ai/prompt.ts', [
  ['import { PLATFORM_FACTS } from "@/lib/ai/platform-guide";', 'import { PLATFORM_FACTS } from "@/lib/ai/platform-guide";\nimport { presetGuideText } from "@/lib/services/design-presets";'],
  ['{"type":"add_page","title":"About"', L('{"type":"apply_preset","presetId":"restaurant-dark"}','{"type":"add_page","title":"About"')],
  ['    `RULES:\n1. Only change things when the customer asks',
   L('    `DESIGN PRESETS (professionally designed looks; choose with the "apply_preset" action):\\n${presetGuideText()}`,','','    `RULES:','1. Only change things when the customer asks')],
  ['for example About, Services and Contact.`,',
   L('for example About, Services and Contact.',
     '10. DESIGN: whenever the customer asks to create a website, redesign, make it professional, premium or luxury, or asks for a different overall look, include exactly ONE apply_preset action with the best matching preset id (a luxury or black and gold request means luxury-black-gold). The preset controls colors, fonts, section backgrounds and spacing. When you use apply_preset do NOT add set_theme and do NOT add color or font style keys; only write the real content (replace_sections, add_page, update_section content). Never use apply_preset for a small edit such as changing one heading or one color. Fill EVERY text field of every section you create with real copy (all service items, all reviews, no "Service Three" or "Explain this service briefly"); if you do not know a detail, leave the field empty instead of keeping a placeholder.`,')],
]);

// ---------- route: do not hide skipped actions ----------
patch('app/api/ai/assistant/route.ts', [
  ['  return NextResponse.json({ reply, actions, plan, limit: config.aiDailyLimit, used });',
   L('  const proposed = parsed && Array.isArray(parsed.actions) ? parsed.actions.length : 0;',
     '  const skipped = Math.max(0, proposed - actions.length);',
     '  if (skipped > 0 && actions.length === 0) {',
     '    reply = `${reply}\\n\\n(None of the suggested changes were valid, so nothing was changed.)`;',
     '  } else if (skipped > 0) {',
     '    reply = `${reply}\\n\\n(${skipped} suggested change${skipped === 1 ? " was" : "s were"} not valid and skipped.)`;',
     '  }',
     '',
     '  return NextResponse.json({ reply, actions, plan, limit: config.aiDailyLimit, used });')],
]);
console.log('Design engine patch applied.');