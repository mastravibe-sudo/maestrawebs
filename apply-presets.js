// Run from the project root:  node apply-presets.js   (then delete this file)
const fs = require("fs");
const L = (...lines) => lines.join("\n");

function load(file) {
  if (!fs.existsSync(file)) throw new Error(`${file} not found. Run this from the project root.`);
  const raw = fs.readFileSync(file, "utf8");
  return { crlf: raw.includes("\r\n"), text: raw.replace(/\r\n/g, "\n") };
}

function edit(file, edits, optional = false) {
  const { crlf, text } = load(file);
  let s = text;
  for (const item of edits) {
    if (typeof item === "function") {
      s = item(s);
      continue;
    }
    const [anchor, replacement, opts] = item;
    if (s.includes(replacement)) continue; // already applied
    if (!s.includes(anchor)) {
      if (optional || (opts && opts.optional)) {
        console.warn(`WARNING ${file}: anchor not found, skipped: ${anchor.slice(0, 70)}`);
        continue;
      }
      throw new Error(`${file}: anchor not found: ${anchor.slice(0, 80)}`);
    }
    s = s.replace(anchor, () => replacement);
  }
  return { file, content: crlf ? s.replace(/\n/g, "\r\n") : s, changed: s !== text };
}

// Works whatever the body of applyAiActions looks like: the old function is kept as applyAiActionsBase.
function wrapApplyAiActions(s) {
  if (s.includes("function applyAiActionsBase(")) return s;
  const re = /export function applyAiActions\(([^)]*)\)\s*:\s*EditorState\s*\{/;
  const m = s.match(re);
  if (!m) throw new Error("lib/services/ai-actions.ts: could not find `export function applyAiActions(...): EditorState {`");
  const params = m[1];
  const names = params.split(",").map((p) => p.split(":")[0].trim().replace(/\?$/, "")).filter(Boolean);
  const wrapper =
    `export function applyAiActions(${params}): EditorState {\n` +
    `  return matchNewSectionsToPreset(${names[0]}, applyAiActionsBase(${names.join(", ")}));\n}\n\n`;
  return s.replace(re, () => wrapper + `function applyAiActionsBase(${params}): EditorState {`);
}

// ---------------- ai-actions.ts ----------------
const detailed = L(
  'export interface RejectedAction {',
  '  type: string;',
  '  reason: string;',
  '}',
  '',
  'const REJECT_REASONS: Record<string, string> = {',
  '  set_theme: "the colors or fonts were not valid",',
  '  set_site_name: "the name was empty",',
  '  add_section: "the section type was not valid",',
  '  update_section: "that section was not found or nothing valid was given to change",',
  '  remove_section: "that section was not found",',
  '  move_section: "that section was not found or the position was not valid",',
  '  add_block: "that section or element type was not valid",',
  '  update_block: "that element was not found",',
  '  remove_block: "that element was not found",',
  '  add_page: "the page name was not valid",',
  '  rename_page: "that page was not found",',
  '  remove_page: "the home page or an unknown page cannot be deleted",',
  '  replace_sections: "no valid sections were given",',
  '  apply_preset: "that design does not exist",',
  '};',
  '',
  '/** Same checks as sanitizeActions, but also reports which actions were dropped and why. */',
  'export function sanitizeActionsDetailed(',
  '  raw: unknown,',
  '  ctx: AiActionContext',
  '): { actions: AiAction[]; rejected: RejectedAction[] } {',
  '  if (!Array.isArray(raw)) return { actions: [], rejected: [] };',
  '  const actions: AiAction[] = [];',
  '  const rejected: RejectedAction[] = [];',
  '  for (const item of raw.slice(0, MAX_ACTIONS)) {',
  '    const type = isRecord(item) && typeof item.type === "string" ? item.type : "unknown";',
  '    const clean = sanitizeActions([item], ctx);',
  '    if (clean.length > 0) actions.push(...clean);',
  '    else rejected.push({ type, reason: REJECT_REASONS[type] ?? "this action is not supported" });',
  '  }',
  '  if (raw.length > MAX_ACTIONS) {',
  '    rejected.push({ type: "extra actions", reason: `only the first ${MAX_ACTIONS} were used` });',
  '  }',
  '  return { actions, rejected };',
  '}',
  '',
  '/** After an AI batch, sections that did not exist before get the active design preset styling. */',
  'function matchNewSectionsToPreset(before: EditorState, after: EditorState): EditorState {',
  '  const preset = after.theme.preset ? getPreset(after.theme.preset) : undefined;',
  '  if (!preset) return after;',
  '  const known = new Set(before.pages.flatMap((page) => page.sections.map((section) => section.id)));',
  '  const hasNew = after.pages.some((page) => page.sections.some((section) => !known.has(section.id)));',
  '  if (!hasNew) return after;',
  '  const styled = applyPresetToPages(after.pages, preset, true);',
  '  return {',
  '    ...after,',
  '    pages: after.pages.map((page, pageIndex) => ({',
  '      ...page,',
  '      sections: page.sections.map((section, sectionIndex) =>',
  '        known.has(section.id) ? section : (styled[pageIndex]?.sections[sectionIndex] ?? section)',
  '      ),',
  '    })),',
  '  };',
  '}',
  '',
  'function buildBlock(spec: AiBlockSpec): SiteBlock {'
);

const sanitizePresetCase = L(
  '      case "apply_preset": {',
  '        const presetId = typeof item.presetId === "string" ? item.presetId : "";',
  '        if (getPreset(presetId)) out.push({ type: "apply_preset", presetId });',
  '        break;',
  '      }',
  '      case "replace_sections": {',
  '        if (!Array.isArray(item.sections)) break;'
);

const removePageApply = L(
  '    case "remove_page": {',
  '      const index = state.pages.findIndex((p) => p.slug === action.slug);',
  '      if (index <= 0 || state.pages.length <= 1) return state;',
  '      return { ...state, pages: state.pages.filter((_, i) => i !== index) };',
  '    }'
);

const presetApply = L(
  removePageApply,
  '    case "apply_preset": {',
  '      const preset = getPreset(action.presetId);',
  '      if (!preset) return state;',
  '      return {',
  '        ...state,',
  '        theme: applyPresetTheme(state.theme, preset),',
  '        pages: applyPresetToPages(state.pages, preset, false),',
  '      };',
  '    }'
);

const describeAnchor = L(
  '    case "remove_page":',
  '      return `Delete the page "${pageLabel(action.slug)}" and everything on it`;'
);

const aiActions = edit("lib/services/ai-actions.ts", [
  [
    'import { MAX_PAGES, createPage, findPage, getSections, setSections, slugify, uniqueSlug } from "@/lib/services/site-pages";',
    L(
      'import { MAX_PAGES, createPage, findPage, getSections, setSections, slugify, uniqueSlug } from "@/lib/services/site-pages";',
      'import { applyPresetTheme, applyPresetToPages, getPreset } from "@/lib/services/design-presets";'
    ),
  ],
  [
    '  | { type: "remove_page"; slug: string };',
    L('  | { type: "remove_page"; slug: string }', '  | { type: "apply_preset"; presetId: string };'),
  ],
  [L('      case "replace_sections": {', '        if (!Array.isArray(item.sections)) break;'), sanitizePresetCase],
  ["function buildBlock(spec: AiBlockSpec): SiteBlock {", detailed],
  [removePageApply, presetApply],
  wrapApplyAiActions,
  [
    'action.type === "remove_section" || action.type === "remove_page");',
    'action.type === "remove_section" || action.type === "remove_page" || action.type === "apply_preset");',
    { optional: true },
  ],
  [
    describeAnchor,
    L(
      describeAnchor,
      '    case "apply_preset":',
      '      return `Apply the "${getPreset(action.presetId)?.label ?? action.presetId}" design to the whole site (colors, fonts and section styling)`;'
    ),
    { optional: true },
  ],
]);

// ---------------- prompt.ts ----------------
const BT = "`";
const promptFile = edit("lib/ai/prompt.ts", [
  [
    'import { PLATFORM_FACTS } from "@/lib/ai/platform-guide";',
    L('import { PLATFORM_FACTS } from "@/lib/ai/platform-guide";', 'import { presetGuideText } from "@/lib/services/design-presets";'),
  ],
  [
    '{"type":"remove_page","slug":"<page slug>"}',
    L('{"type":"remove_page","slug":"<page slug>"}', '{"type":"apply_preset","presetId":"restaurant-dark"}'),
  ],
  [
    "for example About, Services and Contact." + BT + ",",
    L(
      "for example About, Services and Contact.",
      '10. DESIGN: when the customer asks to design or redesign the website, to change the whole look, or describes a type of business, choose the best matching preset from DESIGN PRESETS and use {"type":"apply_preset","presetId":"..."} instead of inventing colors and styles. Put apply_preset FIRST, then replace_sections / add_page with the real content (new sections automatically get the preset styling). Use set_theme or style patches only for small tweaks such as "make the button blue". If no preset fits exactly, use the closest one and say so.',
      "11. Never say you did something that is not in your actions. You cannot add images, photos or logos: do not say you added them. Tell the customer they can upload their own images with the image picker." +
        BT +
        ",",
      "",
      "    " + BT + "DESIGN PRESETS (ready-made professional designs, use the id with apply_preset):\\n${presetGuideText()}" + BT + ","
    ),
  ],
]);

// ---------------- route.ts ----------------
const route = edit("app/api/ai/assistant/route.ts", [
  [
    'import { parseStateSummary, sanitizeActions, type AiAction } from "@/lib/services/ai-actions";',
    L(
      'import { parseStateSummary, sanitizeActionsDetailed, type AiAction, type RejectedAction } from "@/lib/services/ai-actions";',
      'import { honestReply } from "@/lib/ai/honest-reply";'
    ),
  ],
  [
    L("  let actions: AiAction[] = parsed", "    ? sanitizeActions(parsed.actions, {"),
    L(
      "  const checked: { actions: AiAction[]; rejected: RejectedAction[] } = parsed",
      "    ? sanitizeActionsDetailed(parsed.actions, {"
    ),
  ],
  [
    L("      })", "    : [];"),
    L("      })", "    : { actions: [], rejected: [] };", "  let actions: AiAction[] = checked.actions;"),
  ],
  [
    "  return NextResponse.json({ reply, actions, plan, limit: config.aiDailyLimit, used });",
    L(
      "  reply = honestReply({ reply, actions, rejected: checked.rejected, userMessage: message });",
      "  return NextResponse.json({ reply, actions, plan, limit: config.aiDailyLimit, used });"
    ),
  ],
]);

// ---------------- platform-guide.ts ----------------
const guide = edit("lib/ai/platform-guide.ts", [
  [
    "- AI tab: this assistant.",
    "- AI tab: this assistant. It can apply ready-made professional designs (restaurant, clinic, agency, luxury, tech, construction) to the whole site.",
  ],
  [
    "- Autosave.",
    L("- Autosave.", "- Image search, AI image generation and logo creation (customers upload their own images with the image picker)."),
  ],
]);

// ---------------- types/sites.ts (optional) ----------------
const types = edit(
  "types/sites.ts",
  [
    [
      L("  palette?: ExtraColor[];", "}"),
      L(
        "  palette?: ExtraColor[];",
        "  /** Id of the design preset applied by the AI. */",
        "  preset?: string;",
        "}"
      ),
    ],
  ],
  true
);

// Everything was computed in memory. Write only if every file passed.
for (const f of [aiActions, promptFile, route, guide, types]) {
  if (f.changed) fs.writeFileSync(f.file, f.content);
  console.log(f.changed ? "patched " : "already ", f.file);
}
for (const needed of ["lib/services/design-presets.ts", "lib/ai/honest-reply.ts"]) {
  if (!fs.existsSync(needed)) console.warn(`MISSING: ${needed} (copy it into the project)`);
}
console.log("Done. Now run: npx tsc --noEmit");