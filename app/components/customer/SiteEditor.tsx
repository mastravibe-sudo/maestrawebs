// path: app/components/customer/SiteEditor.tsx
"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEventHandler } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Layers,
  Monitor,
  Palette,
  Plus,
  Redo2,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { fetchSiteById, updateSiteDraft } from "@/lib/services/sites.service";
import {
  SECTION_CATALOG,
  cloneSection,
  createSection,
  getString,
  sectionSummary,
} from "@/lib/services/site-sections";
import { cloneBlock, createBlock } from "@/lib/services/site-blocks";
import { MAX_PAGES, createPage, ensurePages, findPage, getSections, setSections } from "@/lib/services/site-pages";
import PagesPanel from "@/app/components/customer/editor/PagesPanel";
import { WORKSPACE_PRESETS, ZOOM_STEPS, useWorkspace, type WorkspacePresetKey } from "@/app/components/customer/editor/useWorkspace";
import { sectionTitle } from "@/lib/services/site-style";
import {
  MAX_EXTRA_COLORS,
  applyStyleChange,
  createExtraColor,
  sectionBackground,
  themePalette,
  type ThemeColorKey,
  type ThemeFontKey,
  type ThemePreset,
} from "@/lib/services/site-theme";
import type { BlockType, ExtraColor, SectionStyle, SectionType, Site, SiteSection } from "@/types/sites";
import SitePreview from "@/app/components/customer/SitePreview";
import SortableRow from "@/app/components/customer/SortableRow";
import IconButton from "@/app/components/customer/IconButton";
import FieldInput from "@/app/components/customer/FieldInput";
import BlockList from "@/app/components/customer/BlockList";
import ThemePanel from "@/app/components/customer/ThemePanel";
import SectionStylePanel from "@/app/components/customer/SectionStylePanel";
import SectionPicker from "@/app/components/customer/SectionPicker";
import { SECTION_ICONS } from "@/app/components/customer/SectionIcons";
import AiPanel from "@/app/components/customer/editor/AiPanel";
import { useAiAssistant } from "@/app/components/customer/editor/useAiAssistant";
import { applyAiActions } from "@/lib/services/ai-actions";
import { useEditorHistory, type EditorState } from "@/app/components/customer/useEditorHistory";

interface SiteEditorProps {
  siteId: string;
}

type DeviceKey = "desktop" | "tablet" | "mobile";
type PanelKey = "sections" | "pages" | "design" | "ai";
type SubTab = "content" | "style" | "blocks";

const DEVICES: Array<{ key: DeviceKey; label: string; width: string; Icon: LucideIcon }> = [
  { key: "desktop", label: "Desktop", width: "100%", Icon: Monitor },
  { key: "tablet", label: "Tablet", width: "768px", Icon: Tablet },
  { key: "mobile", label: "Mobile", width: "390px", Icon: Smartphone },
];

const PANELS: Array<{ key: PanelKey; label: string; Icon: LucideIcon }> = [
  { key: "sections", label: "Sections", Icon: Layers },
  { key: "pages", label: "Pages", Icon: FileText },
  { key: "design", label: "Design", Icon: Palette },
  { key: "ai", label: "AI", Icon: Sparkles },
];

export default function SiteEditor({ siteId }: SiteEditorProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const { state, canUndo, canRedo, reset, commit, undo, redo } = useEditorHistory();

  const [site, setSite] = useState<Site | null>(null);
  const [saved, setSaved] = useState<EditorState | null>(null);
  const [device, setDevice] = useState<DeviceKey>("desktop");
  const [panel, setPanel] = useState<PanelKey>("sections");
  const [activeSlug, setActiveSlug] = useState<string>("home");
  const ws = useWorkspace();

  // The dashboard can open the editor on a given panel, for example /dashboard/sites/<id>?panel=ai
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("panel");
    if (wanted === "ai" || wanted === "design" || wanted === "pages") setPanel(wanted);
  }, []);
  const [subTab, setSubTab] = useState<SubTab>("content");
  const [openId, setOpenId] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const dirty = state !== null && saved !== null && state !== saved;

  const stateRef = useRef<EditorState | null>(null);
  const openIdRef = useRef<string | null>(null);
  const activeSlugRef = useRef<string>("home");
  useEffect(() => {
    stateRef.current = state;
    openIdRef.current = openId;
    activeSlugRef.current = activeSlug;
  });

  const ai = useAiAssistant({
    siteId,
    getState: () => stateRef.current,
    getSelectedId: () => openIdRef.current,
    getActiveSlug: () => activeSlugRef.current,
    onApply: (actions) => commit((cur) => applyAiActions(cur, actions, activeSlugRef.current)),
  });

  const aiPreview = useMemo<EditorState | null>(() => {
    if (!state || !ai.pending) return null;
    return applyAiActions(state, ai.pending, activeSlug);
  }, [state, ai.pending, activeSlug]);

  const sections = useMemo<SiteSection[]>(() => (state ? getSections(state.pages, activeSlug) : []), [state, activeSlug]);

  // If the active page disappears (deleted, or undone), fall back to the first page.
  useEffect(() => {
    if (state && !state.pages.some((p) => p.slug === activeSlug)) {
      setActiveSlug(state.pages[0]?.slug ?? "home");
      setOpenId(null);
    }
  }, [state, activeSlug]);

  const load = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth/login");
        return;
      }

      const found = await fetchSiteById(supabase, siteId);
      if (!found) {
        setError("Site not found.");
        return;
      }

      const initial: EditorState = {
        name: found.name,
        theme: found.theme,
        pages: ensurePages(found.draft_content.pages),
      };

      setSite(found);
      reset(initial);
      setSaved(initial);
      setActiveSlug(initial.pages[0].slug);
      setOpenId(getSections(initial.pages, initial.pages[0].slug)[0]?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load the site.");
    } finally {
      setLoading(false);
    }
  }, [supabase, router, siteId, reset]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (!(event.ctrlKey || event.metaKey)) return;

      const key = event.key.toLowerCase();
      if (key === "z" && !event.shiftKey) {
        event.preventDefault();
        undo();
      } else if (key === "y" || (key === "z" && event.shiftKey)) {
        event.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);

  const mapActive = (cur: EditorState, update: (list: SiteSection[]) => SiteSection[]): EditorState => ({
    ...cur,
    pages: setSections(cur.pages, activeSlug, update(getSections(cur.pages, activeSlug))),
  });

  const patchSection = (sectionId: string, update: (section: SiteSection) => SiteSection, key?: string) => {
    commit((cur) => mapActive(cur, (list) => list.map((s) => (s.id === sectionId ? update(s) : s))), key);
  };

  const switchPage = (slug: string) => {
    if (!state || slug === activeSlug) return;
    setActiveSlug(slug);
    setOpenId(getSections(state.pages, slug)[0]?.id ?? null);
    setSubTab("content");
  };

  const addPage = (title: string) => {
    if (!state || state.pages.length >= MAX_PAGES) return;
    const page = createPage(title, state.pages.map((p) => p.slug));
    commit((cur) => ({ ...cur, pages: [...cur.pages, page] }));
    setActiveSlug(page.slug);
    setOpenId(null);
    setSubTab("content");
  };

  const renamePage = (slug: string, title: string) => {
    commit((cur) => ({ ...cur, pages: cur.pages.map((p) => (p.slug === slug ? { ...p, title } : p)) }), `page-title:${slug}`);
  };

  const duplicatePage = (slug: string) => {
    if (!state || state.pages.length >= MAX_PAGES) return;
    const source = findPage(state.pages, slug);
    if (!source) return;
    const page = createPage(`${source.title} copy`, state.pages.map((p) => p.slug), source.sections.map((s) => cloneSection(s)));
    commit((cur) => ({ ...cur, pages: [...cur.pages, page] }));
    setActiveSlug(page.slug);
    setOpenId(null);
  };

  const deletePage = (slug: string) => {
    if (!state || state.pages.length <= 1 || state.pages[0].slug === slug) return;
    if (!confirm("Delete this page and all its sections?")) return;
    commit((cur) => ({ ...cur, pages: cur.pages.filter((p) => p.slug !== slug) }));
    if (activeSlug === slug) {
      setActiveSlug(state.pages[0].slug);
      setOpenId(null);
    }
  };

  const changeName = (value: string) => {
    commit((cur) => ({ ...cur, name: value }), "name");
  };

  const changeThemeColor = (key: ThemeColorKey, value: string) => {
    commit((cur) => ({ ...cur, theme: { ...cur.theme, [key]: value } }), `theme:${key}`);
  };

  const changeFont = (key: ThemeFontKey, value: string) => {
    commit((cur) => ({ ...cur, theme: { ...cur.theme, [key]: value } }), `theme:${key}`);
  };

  const applyPreset = (preset: ThemePreset) => {
    commit((cur) => ({ ...cur, theme: { ...cur.theme, ...preset.colors } }));
  };

  const addExtraColor = () => {
    commit((cur) => {
      const list = cur.theme.palette ?? [];
      if (list.length >= MAX_EXTRA_COLORS) return cur;
      return { ...cur, theme: { ...cur.theme, palette: [...list, createExtraColor(list.length + 1)] } };
    });
  };

  const changeExtraColor = (id: string, patch: Partial<Omit<ExtraColor, "id">>) => {
    commit(
      (cur) => ({
        ...cur,
        theme: {
          ...cur.theme,
          palette: (cur.theme.palette ?? []).map((color) => (color.id === id ? { ...color, ...patch } : color)),
        },
      }),
      `extra:${id}:${Object.keys(patch).join(",")}`
    );
  };

  const removeExtraColor = (id: string) => {
    commit((cur) => ({
      ...cur,
      theme: { ...cur.theme, palette: (cur.theme.palette ?? []).filter((color) => color.id !== id) },
    }));
  };

  const changeField = (sectionId: string, key: string, value: string) => {
    patchSection(sectionId, (s) => ({ ...s, content: { ...s.content, [key]: value } }), `field:${sectionId}:${key}`);
  };

  const changeSectionStyle = (sectionId: string, key: keyof SectionStyle, value: string) => {
    patchSection(
      sectionId,
      (s) => ({ ...s, style: applyStyleChange(s.style, key, value) }),
      `style:${sectionId}:${key}`
    );
  };

  const resetSectionStyle = (sectionId: string) => {
    patchSection(sectionId, (s) => ({ ...s, style: undefined }));
  };

  const toggleSectionHidden = (sectionId: string) => {
    patchSection(sectionId, (s) => ({ ...s, hidden: !s.hidden }));
  };

  const toggleOpen = (sectionId: string) => {
    setSubTab("content");
    setOpenId((current) => (current === sectionId ? null : sectionId));
  };

  const duplicateSection = (sectionId: string) => {
    if (!state) return;
    const index = sections.findIndex((s) => s.id === sectionId);
    if (index < 0) return;
    const copy = cloneSection(sections[index]);
    commit((cur) => mapActive(cur, (list) => [...list.slice(0, index + 1), copy, ...list.slice(index + 1)]));
    setSubTab("content");
    setOpenId(copy.id);
  };

  const removeSection = (sectionId: string) => {
    if (!confirm("Delete this section?")) return;
    commit((cur) => mapActive(cur, (list) => list.filter((s) => s.id !== sectionId)));
    if (openId === sectionId) setOpenId(null);
  };

  const addSection = (type: SectionType) => {
    const section = createSection(type);
    commit((cur) => mapActive(cur, (list) => [...list, section]));
    setSubTab("content");
    setOpenId(section.id);
    setShowPicker(false);
    setPanel("sections");
  };

  const handleSectionDragStart = (event: DragStartEvent) => {
    setDraggingId(String(event.active.id));
  };

  const handleSectionDragEnd = (event: DragEndEvent) => {
    setDraggingId(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    commit((cur) => {
      const list = getSections(cur.pages, activeSlug);
      const from = list.findIndex((s) => s.id === active.id);
      const to = list.findIndex((s) => s.id === over.id);
      if (from < 0 || to < 0) return cur;
      return { ...cur, pages: setSections(cur.pages, activeSlug, arrayMove(list, from, to)) };
    });
  };

  const addBlock = (sectionId: string, type: BlockType) => {
    patchSection(sectionId, (s) => ({ ...s, blocks: [...(s.blocks ?? []), createBlock(type)] }));
  };

  const changeBlockField = (sectionId: string, blockId: string, key: string, value: string) => {
    patchSection(
      sectionId,
      (s) => ({
        ...s,
        blocks: (s.blocks ?? []).map((b) => (b.id === blockId ? { ...b, content: { ...b.content, [key]: value } } : b)),
      }),
      `block:${blockId}:${key}`
    );
  };

  const removeBlock = (sectionId: string, blockId: string) => {
    patchSection(sectionId, (s) => ({ ...s, blocks: (s.blocks ?? []).filter((b) => b.id !== blockId) }));
  };

  const duplicateBlock = (sectionId: string, blockId: string) => {
    patchSection(sectionId, (s) => {
      const blocks = s.blocks ?? [];
      const index = blocks.findIndex((b) => b.id === blockId);
      if (index < 0) return s;
      return {
        ...s,
        blocks: [...blocks.slice(0, index + 1), cloneBlock(blocks[index]), ...blocks.slice(index + 1)],
      };
    });
  };

  const toggleBlockHidden = (sectionId: string, blockId: string) => {
    patchSection(sectionId, (s) => ({
      ...s,
      blocks: (s.blocks ?? []).map((b) => (b.id === blockId ? { ...b, hidden: !b.hidden } : b)),
    }));
  };

  const reorderBlocks = (sectionId: string, activeId: string, overId: string) => {
    patchSection(sectionId, (s) => {
      const blocks = s.blocks ?? [];
      const from = blocks.findIndex((b) => b.id === activeId);
      const to = blocks.findIndex((b) => b.id === overId);
      if (from < 0 || to < 0) return s;
      return { ...s, blocks: arrayMove(blocks, from, to) };
    });
  };

  const handleSave = async () => {
    if (!site || !state) return;
    if (!state.name.trim()) {
      setError("Site name cannot be empty.");
      return;
    }

    setError("");
    setMessage("");
    setSaving(true);

    try {
      const snapshot = state;
      const base = site.draft_content;
      const content = { ...base, pages: snapshot.pages };

      await updateSiteDraft(supabase, site.id, {
        name: snapshot.name.trim(),
        theme: snapshot.theme,
        draft_content: content,
      });

      setSite({ ...site, name: snapshot.name.trim(), theme: snapshot.theme, draft_content: content });
      setSaved(snapshot);
      setMessage("All changes saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the draft.");
    } finally {
      setSaving(false);
    }
  };

  const handleCopyDesign = async () => {
    const designState = aiPreview ?? state;
    if (!site || !designState) return;

    const design = {
      format: "maestraweb-design",
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      site: {
        name: designState.name,
        subdomain: site.subdomain,
        status: site.status,
      },
      theme: designState.theme,
      activePage: activeSlug,
      includesPendingAiPreview: Boolean(aiPreview),
      pages: designState.pages,
    };

    try {
      await navigator.clipboard.writeText(JSON.stringify(design, null, 2));
      setCopyStatus("copied");
    } catch (err) {
      console.error("Maestra design copy failed:", err);
      setCopyStatus("error");
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-[#0a0a0a] text-gray-400 flex items-center justify-center">Loading editor...</div>;
  }

  if (!site || !state) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center justify-center gap-4">
        <p className="text-red-500">{error || "Site not found."}</p>
        <Link href="/dashboard" className="text-purple-400 hover:underline">Back to dashboard</Link>
      </div>
    );
  }

  const deviceWidth = DEVICES.find((d) => d.key === device)?.width ?? "100%";
  const palette = themePalette(state.theme);

  return (
    <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-white lg:h-screen lg:overflow-hidden">
      <div className="sticky top-0 z-30 shrink-0 bg-[#0a0a0a]/95 backdrop-blur border-b border-gray-800 px-5 py-3 flex flex-wrap items-center justify-between gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/dashboard" className="text-gray-400 hover:text-white text-sm shrink-0">&larr; Dashboard</Link>
          <span className="h-5 w-px bg-gray-800" />
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{state.name || site.name}</p>
            <p className="text-xs text-gray-500 truncate">{site.subdomain}.maestrawebs.com</p>
          </div>
          <span className="text-xs uppercase tracking-wide bg-white/10 px-3 py-1 rounded-full text-gray-300">{site.status}</span>
        </div>

        <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1">
          {DEVICES.map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              title={label}
              aria-label={label}
              onClick={() => setDevice(key)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
                device === key ? "bg-white/15 text-white" : "text-gray-400 hover:text-white"
              }`}
            >
              <Icon size={16} />
              <span className="hidden xl:inline">{label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-end gap-2">
          <IconButton label="Undo (Ctrl+Z)" onClick={undo} disabled={!canUndo}>
            <Undo2 size={18} />
          </IconButton>
          <IconButton label="Redo (Ctrl+Y)" onClick={redo} disabled={!canRedo}>
            <Redo2 size={18} />
          </IconButton>

          {dirty ? (
            <span className="flex items-center gap-2 text-yellow-400 text-sm">
              <span className="h-2 w-2 rounded-full bg-yellow-400" />
              Unsaved changes
            </span>
          ) : (
            message && (
              <span className="flex items-center gap-2 text-green-400 text-sm">
                <span className="h-2 w-2 rounded-full bg-green-400" />
                {message}
              </span>
            )
          )}

          <button
            type="button"
            onClick={handleCopyDesign}
            disabled={!site || !state}
            title="Copy the complete website design as JSON. Pending AI preview changes are included."
            className="border border-gray-700 hover:bg-white/10 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-50"
          >
            <span className="inline-flex items-center gap-2">
              <Copy size={16} />
              {copyStatus === "copied" ? "Copied JSON!" : copyStatus === "error" ? "Copy failed - retry" : "Copy Design"}
            </span>
          </button>

          <button
            onClick={handleSave}
            disabled={saving || !dirty}
            className="bg-linear-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 px-7 py-2.5 rounded-xl font-semibold transition-all disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {error && <p className="shrink-0 px-6 pt-3 text-sm text-red-500">{error}</p>}

      <div className="hidden shrink-0 items-center justify-between gap-3 border-b border-gray-800 bg-[#0d0d12] px-4 py-1.5 text-xs lg:flex">
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-gray-400">
            Workspace
            <select
              value={ws.preset}
              onChange={(event) => {
                const key = event.target.value as WorkspacePresetKey;
                ws.setPreset(key);
                if (key === "ai") setPanel("ai");
                if (key === "content") setPanel("sections");
              }}
              className="rounded-md border border-gray-800 bg-white/5 px-2 py-1 text-xs font-medium text-white outline-none focus:border-purple-500"
            >
              {ws.preset === "custom" && <option value="custom" className="bg-[#1a1a1a]">Custom</option>}
              {WORKSPACE_PRESETS.map((preset) => (
                <option key={preset.key} value={preset.key} className="bg-[#1a1a1a]">
                  {preset.label}
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={ws.toggleCollapsed} className="rounded-md px-2 py-1 text-gray-400 hover:bg-white/10 hover:text-white">
            {ws.collapsed ? "Show panel" : "Hide panel"}
          </button>
          <button type="button" onClick={ws.reset} className="rounded-md px-2 py-1 text-gray-400 hover:bg-white/10 hover:text-white">
            Reset layout
          </button>
        </div>
        <div className="flex items-center gap-1 text-gray-400">
          <span className="mr-1">Zoom</span>
          <button type="button" aria-label="Zoom out" onClick={ws.zoomOut} disabled={ws.zoom <= ZOOM_STEPS[0]} className="h-6 w-6 rounded-md hover:bg-white/10 hover:text-white disabled:opacity-30">-</button>
          <button type="button" aria-label="Reset zoom to 100%" onClick={ws.resetZoom} className="min-w-12 rounded-md px-2 py-1 hover:bg-white/10 hover:text-white">{ws.zoom}%</button>
          <button type="button" aria-label="Zoom in" onClick={ws.zoomIn} disabled={ws.zoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]} className="h-6 w-6 rounded-md hover:bg-white/10 hover:text-white disabled:opacity-30">+</button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 lg:flex-row lg:gap-0 lg:p-0">
        <div
          className={`min-w-0 space-y-5 lg:w-[var(--panel-w)] lg:shrink-0 lg:overflow-y-auto lg:p-5 ${ws.collapsed ? "lg:hidden" : ""}`}
          style={{ "--panel-w": `${ws.width}px` } as CSSProperties}
        >
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Page</span>
            <select
              value={activeSlug}
              onChange={(event) => switchPage(event.target.value)}
              className="flex-1 rounded-lg border border-gray-800 bg-white/5 px-3 py-2 text-sm font-medium outline-none focus:border-purple-500"
            >
              {state.pages.map((page) => (
                <option key={page.slug} value={page.slug} className="bg-[#1a1a1a]">
                  {page.title || page.slug}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-1 bg-white/5 rounded-xl p-1">
            {PANELS.map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setPanel(key)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  panel === key ? "bg-white/15 text-white" : "text-gray-400 hover:text-white"
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>

          {panel === "pages" && (
            <PagesPanel
              pages={state.pages}
              activeSlug={activeSlug}
              maxPages={MAX_PAGES}
              onSwitch={switchPage}
              onAdd={addPage}
              onRename={renamePage}
              onDuplicate={duplicatePage}
              onDelete={deletePage}
            />
          )}

          {panel === "design" && (
            <ThemePanel
              name={state.name}
              theme={state.theme}
              onName={changeName}
              onColor={changeThemeColor}
              onFont={changeFont}
              onPreset={applyPreset}
              onAddExtra={addExtraColor}
              onChangeExtra={changeExtraColor}
              onRemoveExtra={removeExtraColor}
            />
          )}

          {panel === "ai" && (
            <div className="h-[72vh] rounded-2xl border border-gray-800 bg-[#15151A] p-3">
              <AiPanel ai={ai} editorState={state} activePage={activeSlug} />
            </div>
          )}

          {panel === "sections" && (
            <>
              <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 px-4 py-3 text-xs text-blue-200 leading-relaxed">
                Click a section to edit it. Drag its title or the grip icon to change the order. Use the eye icon to
                hide a section without deleting it.
              </div>

              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Page sections ({sections.length})</h3>
                <button
                  type="button"
                  onClick={() => setShowPicker(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-linear-to-r from-purple-600 to-blue-600"
                >
                  <Plus size={16} />
                  Add section
                </button>
              </div>

              {sections.length === 0 && (
                <div className="rounded-2xl border border-dashed border-gray-700 p-10 text-center">
                  <p className="font-semibold mb-1">Your page is empty</p>
                  <p className="text-sm text-gray-400">Add your first section to start building.</p>
                </div>
              )}

              <DndContext
                id="sections-dnd"
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleSectionDragStart}
                onDragEnd={handleSectionDragEnd}
                onDragCancel={() => setDraggingId(null)}
              >
                <SortableContext items={sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-3">
                    {sections.map((section) => {
                      const definition = SECTION_CATALOG[section.type];
                      if (!definition) return null;
                      const Icon = SECTION_ICONS[section.type];
                      const isOpen = openId === section.id && draggingId === null;
                      const dot = sectionBackground(section.style);
                      const blockCount = (section.blocks ?? []).length;
                      const visibleFields = definition.fields.filter(
                        (field) =>
                          !field.showWhen || field.showWhen.in.includes(getString(section.content, field.showWhen.key))
                      );

                      return (
                        <SortableRow key={section.id} id={section.id} className="bg-[#1a1a1a] border border-gray-800 rounded-2xl">
                          {(handle, dragListeners) => (
                            <>
                              <div className="flex items-center gap-1 p-3">
                                {handle}
                                <button
                                  type="button"
                                  onPointerDown={dragListeners?.onPointerDown as PointerEventHandler<HTMLButtonElement> | undefined}
                                  onClick={() => toggleOpen(section.id)}
                                  className="flex-1 min-w-0 flex items-center gap-3 text-left px-1 cursor-grab active:cursor-grabbing"
                                >
                                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300">
                                    <Icon size={18} />
                                  </span>
                                  <span className="min-w-0">
                                    <span className={`flex items-center gap-2 font-semibold ${section.hidden ? "text-gray-500" : ""}`}>
                                      {dot && (
                                        <span
                                          className="inline-block h-3 w-3 rounded-full border border-white/20"
                                          style={{ background: dot }}
                                        />
                                      )}
                                      {definition.label}
                                      {section.hidden ? " (hidden)" : ""}
                                    </span>
                                    <span className="block text-xs text-gray-500 truncate">{sectionSummary(section)}</span>
                                  </span>
                                </button>
                                <IconButton
                                  label={section.hidden ? "Show section" : "Hide section"}
                                  onClick={() => toggleSectionHidden(section.id)}
                                >
                                  {section.hidden ? <EyeOff size={16} /> : <Eye size={16} />}
                                </IconButton>
                                <IconButton label="Duplicate section" onClick={() => duplicateSection(section.id)}>
                                  <Copy size={16} />
                                </IconButton>
                                <IconButton label="Delete section" danger onClick={() => removeSection(section.id)}>
                                  <Trash2 size={16} />
                                </IconButton>
                                <IconButton label={isOpen ? "Collapse" : "Expand"} onClick={() => toggleOpen(section.id)}>
                                  <ChevronDown size={16} className={isOpen ? "rotate-180 transition-transform" : "transition-transform"} />
                                </IconButton>
                              </div>

                              {isOpen && (
                                <div className="border-t border-gray-800">
                                  <div className="flex gap-1 px-4 pt-3">
                                    {(
                                      [
                                        { key: "content", label: "Content" },
                                        { key: "style", label: "Style" },
                                        { key: "blocks", label: `Blocks${blockCount ? ` (${blockCount})` : ""}` },
                                      ] as Array<{ key: SubTab; label: string }>
                                    ).map((tab) => (
                                      <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setSubTab(tab.key)}
                                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                                          subTab === tab.key ? "bg-white/15 text-white" : "text-gray-400 hover:text-white"
                                        }`}
                                      >
                                        {tab.label}
                                      </button>
                                    ))}
                                  </div>

                                  <div className="p-4 space-y-4">
                                    {subTab === "content" && (
                                      <>
                                        {visibleFields.length === 0 && (
                                          <div className="text-sm text-gray-400">
                                            This is a blank section. Open the{" "}
                                            <button
                                              type="button"
                                              onClick={() => setSubTab("blocks")}
                                              className="text-purple-400 hover:underline"
                                            >
                                              Blocks
                                            </button>{" "}
                                            tab to add headings, text, images and buttons.
                                          </div>
                                        )}
                                        {visibleFields.map((field) => (
                                          <div key={field.key} className="space-y-4">
                                            {field.heading && (
                                              <p className="pt-3 text-xs uppercase tracking-wide text-gray-500 border-t border-gray-800">
                                                {field.heading}
                                              </p>
                                            )}
                                            <FieldInput
                                              field={field}
                                              value={getString(section.content, field.key)}
                                              onChange={(value) => changeField(section.id, field.key, value)}
                                            />
                                          </div>
                                        ))}
                                      </>
                                    )}

                                    {subTab === "style" && (
                                      <SectionStylePanel
                                        style={section.style}
                                        theme={state.theme}
                                        palette={palette}
                                        onChange={(key, value) => changeSectionStyle(section.id, key, value)}
                                        onReset={() => resetSectionStyle(section.id)}
                                      />
                                    )}

                                    {subTab === "blocks" && (
                                      <>
                                        <p className="text-xs text-gray-500">
                                          Blocks are extra items shown under this section: headings, text, images and buttons.
                                          Drag them to change the order.
                                        </p>
                                        <BlockList
                                          blocks={section.blocks ?? []}
                                          onAdd={(type) => addBlock(section.id, type)}
                                          onChange={(blockId, key, value) => changeBlockField(section.id, blockId, key, value)}
                                          onRemove={(blockId) => removeBlock(section.id, blockId)}
                                          onDuplicate={(blockId) => duplicateBlock(section.id, blockId)}
                                          onToggleHidden={(blockId) => toggleBlockHidden(section.id, blockId)}
                                          onReorder={(activeId, overId) => reorderBlocks(section.id, activeId, overId)}
                                        />
                                      </>
                                    )}
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </SortableRow>
                      );
                    })}
                  </div>
                </SortableContext>
              </DndContext>

              {sections.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowPicker(true)}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl border border-dashed border-gray-700 py-4 text-gray-400 hover:text-white hover:border-gray-500 transition-all"
                >
                  <Plus size={18} />
                  Add section
                </button>
              )}
            </>
          )}
        </div>

        {!ws.collapsed && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize panel (drag, or use the left and right arrow keys)"
            tabIndex={0}
            onPointerDown={ws.startResize}
            onKeyDown={ws.onResizeKey}
            className="hidden w-1.5 shrink-0 cursor-col-resize touch-none bg-transparent transition-colors hover:bg-purple-500/60 focus:bg-purple-500/60 focus:outline-none lg:block"
          />
        )}

        <div className="min-w-0 lg:flex-1 lg:overflow-y-auto lg:p-5">
          <div className="rounded-2xl border border-gray-800 bg-[#111111] overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-gray-800 bg-[#161616]">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-500/70" />
              <span className="ml-3 flex-1 truncate rounded-md bg-black/40 px-3 py-1 text-xs text-gray-500">
                https://{site.subdomain}.maestrawebs.com
              </span>
              <span className="text-xs text-gray-500 capitalize">{device}</span>
            </div>
            <div className="max-h-[78vh] overflow-y-auto p-3 lg:max-h-none lg:overflow-visible">
              {aiPreview && (
                <div className="mb-3 rounded-lg border border-purple-500/30 bg-purple-500/10 px-3 py-2 text-xs text-purple-200">
                  Previewing AI changes. Click Apply in the AI tab to keep them, or Discard.
                </div>
              )}
              <div
                className="mx-auto overflow-hidden rounded-xl transition-all duration-300"
                style={{ width: deviceWidth, maxWidth: "100%", zoom: ws.zoom / 100 }}
              >
                <SitePreview
                  siteName={(aiPreview ?? state).name || site.name}
                  theme={(aiPreview ?? state).theme}
                  sections={getSections((aiPreview ?? state).pages, activeSlug)}
                  editing
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hidden shrink-0 items-center justify-between gap-4 border-t border-gray-800 bg-[#0d0d12] px-4 py-1.5 text-xs text-gray-400 lg:flex">
        <span className="capitalize">
          {device} · {state.pages.find((page) => page.slug === activeSlug)?.title ?? activeSlug} · {ws.zoom}%
        </span>
        <span>{sections.find((section) => section.id === openId) ? `Selected: ${sectionTitle(sections.find((section) => section.id === openId) as SiteSection)}` : "Nothing selected"}</span>
      </div>

      {showPicker && <SectionPicker onPick={addSection} onClose={() => setShowPicker(false)} />}
    </div>
  );
}