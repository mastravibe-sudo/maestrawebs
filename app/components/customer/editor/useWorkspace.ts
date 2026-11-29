// path: app/components/customer/editor/useWorkspace.ts
"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";

export const PANEL_MIN = 320;
export const PANEL_MAX = 720;
export const PANEL_DEFAULT = 480;
export const ZOOM_STEPS = [50, 75, 90, 100, 110, 125, 150];

export type WorkspacePresetKey = "design" | "content" | "ai" | "minimal";
export type WorkspacePreset = WorkspacePresetKey | "custom";

export const WORKSPACE_PRESETS: Array<{ key: WorkspacePresetKey; label: string; width: number; collapsed: boolean }> = [
  { key: "design", label: "Design", width: 480, collapsed: false },
  { key: "content", label: "Content", width: 600, collapsed: false },
  { key: "ai", label: "AI", width: 540, collapsed: false },
  { key: "minimal", label: "Minimal", width: 480, collapsed: true },
];

export interface WorkspaceState {
  width: number;
  collapsed: boolean;
  zoom: number;
  preset: WorkspacePreset;
}

const DEFAULT_STATE: WorkspaceState = { width: PANEL_DEFAULT, collapsed: false, zoom: 100, preset: "design" };

/** Kept in this browser only. It is never saved inside the website content. */
const STORAGE_KEY = "maestra.editor.workspace.v1";

export function clampWidth(width: number): number {
  return Math.min(PANEL_MAX, Math.max(PANEL_MIN, Math.round(width)));
}

/** Reads a saved layout and ignores anything that is not valid. */
export function parseWorkspace(raw: string | null): WorkspaceState {
  if (!raw) return DEFAULT_STATE;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return DEFAULT_STATE;
    const v = value as Record<string, unknown>;
    const width = typeof v.width === "number" && Number.isFinite(v.width) ? clampWidth(v.width) : DEFAULT_STATE.width;
    const zoom = typeof v.zoom === "number" && ZOOM_STEPS.includes(v.zoom) ? v.zoom : DEFAULT_STATE.zoom;
    const known = WORKSPACE_PRESETS.some((preset) => preset.key === v.preset);
    return {
      width,
      zoom,
      collapsed: v.collapsed === true,
      preset: known ? (v.preset as WorkspacePresetKey) : v.preset === "custom" ? "custom" : DEFAULT_STATE.preset,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useWorkspace() {
  const [state, setState] = useState<WorkspaceState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);
  const widthRef = useRef(state.width);

  useEffect(() => {
    try {
      setState(parseWorkspace(window.localStorage.getItem(STORAGE_KEY)));
    } catch {
      // storage can be blocked; the default layout is used
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    widthRef.current = state.width;
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore: the layout just will not be remembered
    }
  }, [state, loaded]);

  const update = useCallback((patch: Partial<WorkspaceState>) => setState((current) => ({ ...current, ...patch })), []);

  const setPreset = useCallback((key: WorkspacePresetKey) => {
    const preset = WORKSPACE_PRESETS.find((item) => item.key === key);
    if (preset) setState((current) => ({ ...current, width: preset.width, collapsed: preset.collapsed, preset: key }));
  }, []);

  const startResize = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      event.preventDefault();
      const startX = event.clientX;
      const startWidth = widthRef.current;
      const move = (e: PointerEvent) => update({ width: clampWidth(startWidth + e.clientX - startX), preset: "custom" });
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        document.body.style.userSelect = "";
      };
      document.body.style.userSelect = "none";
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    },
    [update]
  );

  const onResizeKey = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>) => {
      if (event.key === "ArrowLeft") update({ width: clampWidth(widthRef.current - 24), preset: "custom" });
      if (event.key === "ArrowRight") update({ width: clampWidth(widthRef.current + 24), preset: "custom" });
    },
    [update]
  );

  const stepZoom = useCallback((direction: 1 | -1) => {
    setState((current) => {
      const index = ZOOM_STEPS.indexOf(current.zoom);
      const next = ZOOM_STEPS[Math.min(ZOOM_STEPS.length - 1, Math.max(0, (index < 0 ? ZOOM_STEPS.indexOf(100) : index) + direction))];
      return { ...current, zoom: next };
    });
  }, []);

  return {
    ...state,
    setPreset,
    startResize,
    onResizeKey,
    toggleCollapsed: () => setState((current) => ({ ...current, collapsed: !current.collapsed, preset: "custom" })),
    zoomIn: () => stepZoom(1),
    zoomOut: () => stepZoom(-1),
    resetZoom: () => update({ zoom: 100 }),
    reset: () => setState(DEFAULT_STATE),
  };
}