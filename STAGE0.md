Stage 0: make the project compile. Inspect first, then fix. Be concise, edit files directly, no long explanations.

CONTEXT
Project mestra-app (Next.js App Router, React 19, TypeScript, Tailwind v4, Supabase, dnd-kit). Windows + PowerShell.
I added a Groq AI assistant for the customer site editor. These new files exist (or should): app/api/ai/assistant/route.ts, app/api/ai/test/route.ts, lib/ai/{groq,plan,prompt,platform-guide}.ts, lib/services/{ai-actions,plans}.ts, app/components/customer/editor/{useAiAssistant.ts,AiPanel.tsx,EditorSidebar.tsx}, supabase/ai_usage.sql (already run in Supabase, creates table ai_usage and function consume_ai_message(p_limit integer) returning integer, -1 = limit reached).
The AI files were written against a redesigned editor from an earlier chat that is NOT fully in the project. Reference code for that redesign is in docs/editor-redesign-reference.md (I will add it). It contains: lib/services/site-style.ts, app/components/customer/editor/{types,controls,EditorToolbar,SectionNavigator,ElementsPanel,LayersPanel,EditorCanvas,EditorProperties,ContentSettings,DesignSettings,LayoutSettings,AdvancedSettings}.tsx, updated types/sites.ts, lib/services/site-theme.ts, SitePreview.tsx, SiteEditor.tsx.

CURRENT `npx tsc --noEmit` ERRORS
- Cannot find module '@/lib/ai/groq' (route.ts and app/api/ai/test/route.ts)
- supabase.rpc("consume_ai_message", ...) "not assignable to parameter of type 'never'" in app/api/ai/assistant/route.ts (probably a typed Supabase client; fix with a typed cast or by adding the function to the types, no `any`)
- 'err' is of type 'unknown' in route.ts (follows from the missing groq module)
- Missing modules: editor/types, editor/SectionNavigator, editor/ElementsPanel, editor/LayersPanel, lib/services/site-style
- Property 'name' does not exist on type 'SiteSection' (lib/services/ai-actions.ts)

TASKS
1. Read the real current files: types/sites.ts, SiteEditor.tsx, SitePreview.tsx, EditorSidebar.tsx, lib/services/site-sections.ts, site-blocks.ts, site-theme.ts, useEditorHistory.ts, and the redesign reference. Report in 5 lines which redesign pieces are missing.
2. Apply the missing redesign pieces from docs/editor-redesign-reference.md, adapting them to the real current code. Keep existing saved sites loading (all new fields optional). Do not delete working features.
3. Finish the AI integration in SiteEditor.tsx: SidebarTab includes "ai"; useAiAssistant hook (getState from a state ref, getSelectedId from a ref, onApply = commit(cur => applyAiActions(cur, actions))); aiPreview via useMemo shown on EditorCanvas (siteName, theme, sections) with a banner "Previewing AI changes"; pass ai and editorState props to EditorSidebar.
4. Fix groq import and the rpc typing. Confirm @/lib/supabase/server exports the createClient the route uses (check app/api/customer/media/route.ts for the right import).
5. Run `npx tsc --noEmit` until 0 errors, then `npm run build`.
6. Manual test list for me at the end: open editor, AI tab, "Create a website for a dental clinic called Smile Care", preview, Apply, Ctrl+Z, section drag, autosave.
7. Delete app/api/ai/test/route.ts after the build passes.
Final report only: files changed, tsc/build result, blockers.

AFTER THAT, in this order, one stage at a time (tsc after each):
A. Pages manager: multi-page editing, page switcher, Pages tab, AI actions add_page/rename_page/remove_page, update lib/ai/prompt.ts and platform-guide.ts.
B. Canvas element editing: select element, floating toolbar, drag reorder inside a section, resize handles (width) for image/button, color and size controls. Extend block model with optional style fields and render them in SitePreview.
C. Assets tab (R2 media API), D. responsive overrides (style.tablet/style.mobile, never overwrite desktop), E. reusable components + design system, F. real per-plan limits (I will send the tool list; replace placeholders in lib/services/plans.ts).
Security: confirm profiles.plan cannot be updated by the customer (RLS).

Complete Stage 0 (tasks 1-7), give the final report, and STOP. Do not start stages A-F until I say so.