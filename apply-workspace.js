const fs = require('fs');
const report = [];

// All-or-nothing: if one edit cannot be placed, the file is left untouched.
function patchFile(file, edits) {
  if (!fs.existsSync(file)) { report.push('MISSING FILE  ' + file); return; }
  let s = fs.readFileSync(file, 'utf8');
  const crlf = s.includes('\r\n');
  s = s.replace(/\r\n/g, '\n');
  let changed = false;
  for (const [a, b] of edits) {
    if (s.includes(b)) continue;
    if (!s.includes(a)) { report.push('SKIPPED       ' + file + '  (anchor not found: ' + a.slice(0, 60).replace(/\n/g, ' ') + ')'); return; }
    s = s.replace(a, () => b);
    changed = true;
  }
  if (changed) { fs.writeFileSync(file, crlf ? s.replace(/\n/g, '\r\n') : s); report.push('patched       ' + file); }
  else report.push('already ok    ' + file);
}
const L = (...x) => x.join('\n');

patchFile('app/components/customer/SiteEditor.tsx', [
  // imports
  ['import { useCallback, useEffect, useMemo, useRef, useState, type PointerEventHandler } from "react";',
   'import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEventHandler } from "react";'],
  ['import PagesPanel from "@/app/components/customer/editor/PagesPanel";',
   L('import PagesPanel from "@/app/components/customer/editor/PagesPanel";',
     'import { WORKSPACE_PRESETS, ZOOM_STEPS, useWorkspace, type WorkspacePresetKey } from "@/app/components/customer/editor/useWorkspace";',
     'import { sectionTitle } from "@/lib/services/site-style";')],
  // hook
  ['  const [activeSlug, setActiveSlug] = useState<string>("home");',
   L('  const [activeSlug, setActiveSlug] = useState<string>("home");', '  const ws = useWorkspace();')],
  // full-height workspace: header on top, body fills the rest, each side scrolls by itself on large screens
  ['    <div className="min-h-screen bg-[#0a0a0a] text-white">\n      <div className="sticky top-0 z-30 ',
   '    <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-white lg:h-screen lg:overflow-hidden">\n      <div className="sticky top-0 z-30 shrink-0 '],
  // workspace bar + body
  [L('      {error && <p className="text-red-500 text-sm px-6 pt-4">{error}</p>}', '', '      <div className="grid lg:grid-cols-[480px_1fr] gap-6 p-6">', '        <div className="space-y-5 min-w-0">'),
   L('      {error && <p className="shrink-0 px-6 pt-3 text-sm text-red-500">{error}</p>}',
     '',
     '      <div className="hidden shrink-0 items-center justify-between gap-3 border-b border-gray-800 bg-[#0d0d12] px-4 py-1.5 text-xs lg:flex">',
     '        <div className="flex items-center gap-3">',
     '          <label className="flex items-center gap-2 text-gray-400">',
     '            Workspace',
     '            <select',
     '              value={ws.preset}',
     '              onChange={(event) => {',
     '                const key = event.target.value as WorkspacePresetKey;',
     '                ws.setPreset(key);',
     '                if (key === "ai") setPanel("ai");',
     '                if (key === "content") setPanel("sections");',
     '              }}',
     '              className="rounded-md border border-gray-800 bg-white/5 px-2 py-1 text-xs font-medium text-white outline-none focus:border-purple-500"',
     '            >',
     '              {ws.preset === "custom" && <option value="custom" className="bg-[#1a1a1a]">Custom</option>}',
     '              {WORKSPACE_PRESETS.map((preset) => (',
     '                <option key={preset.key} value={preset.key} className="bg-[#1a1a1a]">',
     '                  {preset.label}',
     '                </option>',
     '              ))}',
     '            </select>',
     '          </label>',
     '          <button type="button" onClick={ws.toggleCollapsed} className="rounded-md px-2 py-1 text-gray-400 hover:bg-white/10 hover:text-white">',
     '            {ws.collapsed ? "Show panel" : "Hide panel"}',
     '          </button>',
     '          <button type="button" onClick={ws.reset} className="rounded-md px-2 py-1 text-gray-400 hover:bg-white/10 hover:text-white">',
     '            Reset layout',
     '          </button>',
     '        </div>',
     '        <div className="flex items-center gap-1 text-gray-400">',
     '          <span className="mr-1">Zoom</span>',
     '          <button type="button" aria-label="Zoom out" onClick={ws.zoomOut} disabled={ws.zoom <= ZOOM_STEPS[0]} className="h-6 w-6 rounded-md hover:bg-white/10 hover:text-white disabled:opacity-30">-</button>',
     '          <button type="button" aria-label="Reset zoom to 100%" onClick={ws.resetZoom} className="min-w-12 rounded-md px-2 py-1 hover:bg-white/10 hover:text-white">{ws.zoom}%</button>',
     '          <button type="button" aria-label="Zoom in" onClick={ws.zoomIn} disabled={ws.zoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]} className="h-6 w-6 rounded-md hover:bg-white/10 hover:text-white disabled:opacity-30">+</button>',
     '        </div>',
     '      </div>',
     '',
     '      <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 lg:flex-row lg:gap-0 lg:p-0">',
     '        <div',
     '          className={`min-w-0 space-y-5 lg:w-[var(--panel-w)] lg:shrink-0 lg:overflow-y-auto lg:p-5 ${ws.collapsed ? "lg:hidden" : ""}`}',
     '          style={{ "--panel-w": `${ws.width}px` } as CSSProperties}',
     '        >')],
  // resizer between panel and canvas, canvas scrolls by itself
  ['        </div>\n\n        <div className="lg:sticky lg:top-24 lg:self-start min-w-0">',
   L('        </div>', '',
     '        {!ws.collapsed && (',
     '          <div',
     '            role="separator"',
     '            aria-orientation="vertical"',
     '            aria-label="Resize panel (drag, or use the left and right arrow keys)"',
     '            tabIndex={0}',
     '            onPointerDown={ws.startResize}',
     '            onKeyDown={ws.onResizeKey}',
     '            className="hidden w-1.5 shrink-0 cursor-col-resize touch-none bg-transparent transition-colors hover:bg-purple-500/60 focus:bg-purple-500/60 focus:outline-none lg:block"',
     '          />',
     '        )}', '',
     '        <div className="min-w-0 lg:flex-1 lg:overflow-y-auto lg:p-5">')],
  ['            <div className="p-3 max-h-[78vh] overflow-y-auto">',
   '            <div className="max-h-[78vh] overflow-y-auto p-3 lg:max-h-none lg:overflow-visible">'],
  ['                style={{ width: deviceWidth, maxWidth: "100%" }}',
   '                style={{ width: deviceWidth, maxWidth: "100%", zoom: ws.zoom / 100 }}'],
  // status bar
  ['      </div>\n\n      {showPicker && <SectionPicker',
   L('      </div>', '',
     '      <div className="hidden shrink-0 items-center justify-between gap-4 border-t border-gray-800 bg-[#0d0d12] px-4 py-1.5 text-xs text-gray-400 lg:flex">',
     '        <span className="capitalize">',
     '          {device} · {state.pages.find((page) => page.slug === activeSlug)?.title ?? activeSlug} · {ws.zoom}%',
     '        </span>',
     '        <span>{sections.find((section) => section.id === openId) ? `Selected: ${sectionTitle(sections.find((section) => section.id === openId) as SiteSection)}` : "Nothing selected"}</span>',
     '      </div>', '',
     '      {showPicker && <SectionPicker')],
]);

console.log(report.join('\n'));
console.log(report.some((r) => r.startsWith('SKIPPED') || r.startsWith('MISSING')) ? '\nSome files were NOT changed. Send the lines above.' : '\nWorkspace patch applied.');