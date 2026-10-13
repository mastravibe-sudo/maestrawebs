// path: app/components/customer/useEditorHistory.ts
"use client";

import { useCallback, useState } from "react";
import type { SiteSection, SiteTheme } from "@/types/sites";

export interface EditorState {
  name: string;
  theme: SiteTheme;
  sections: SiteSection[];
}

interface History {
  past: EditorState[];
  present: EditorState | null;
  future: EditorState[];
  key: string | null;
  time: number;
}

const HISTORY_LIMIT = 50;
const MERGE_WINDOW_MS = 1000;

export function useEditorHistory() {
  const [history, setHistory] = useState<History>({
    past: [],
    present: null,
    future: [],
    key: null,
    time: 0,
  });

  const reset = useCallback((state: EditorState) => {
    setHistory({ past: [], present: state, future: [], key: null, time: 0 });
  }, []);

  const commit = useCallback((update: (current: EditorState) => EditorState, key?: string) => {
    const now = Date.now();
    setHistory((h) => {
      if (!h.present) return h;
      const next = update(h.present);
      if (next === h.present) return h;
      const merge = key !== undefined && h.key === key && now - h.time < MERGE_WINDOW_MS;
      return {
        past: merge ? h.past : [...h.past, h.present].slice(-HISTORY_LIMIT),
        present: next,
        future: [],
        key: key ?? null,
        time: now,
      };
    });
  }, []);

  const undo = useCallback(() => {
    setHistory((h) => {
      if (!h.present || h.past.length === 0) return h;
      return {
        past: h.past.slice(0, -1),
        present: h.past[h.past.length - 1],
        future: [h.present, ...h.future],
        key: null,
        time: 0,
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((h) => {
      if (!h.present || h.future.length === 0) return h;
      return {
        past: [...h.past, h.present],
        present: h.future[0],
        future: h.future.slice(1),
        key: null,
        time: 0,
      };
    });
  }, []);

  return {
    state: history.present,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    reset,
    commit,
    undo,
    redo,
  };
}