// path: app/components/customer/editor/useAiAssistant.ts
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { summarizeState, type AiAction } from "@/lib/services/ai-actions";
import { newId } from "@/lib/services/site-sections";
import type { PlanKey } from "@/lib/services/plans";
import type { EditorState } from "@/app/components/customer/useEditorHistory";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  actions?: AiAction[];
  status?: "pending" | "applied" | "discarded";
  error?: boolean;
}

export interface AiUsage {
  plan: PlanKey;
  used: number;
  limit: number;
}

interface Options {
  siteId: string;
  getState: () => EditorState | null;
  getSelectedId: () => string | null;
  getActiveSlug: () => string;
  onApply: (actions: AiAction[]) => void;
}

const HISTORY_LIMIT = 8;

export function useAiAssistant(options: Options) {
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  });

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [usage, setUsage] = useState<AiUsage | null>(null);

  const messagesRef = useRef<ChatMessage[]>([]);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const busyRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(async (text: string) => {
    const message = text.trim();
    const { siteId, getState, getSelectedId, getActiveSlug } = optionsRef.current;
    const state = getState();
    if (!message || !state || busyRef.current) return;

    busyRef.current = true;
    const history = messagesRef.current
      .filter((m) => !m.error)
      .slice(-HISTORY_LIMIT)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [
      ...prev.map((m) => (m.status === "pending" ? { ...m, status: "discarded" as const } : m)),
      { id: newId("msg"), role: "user", content: message },
    ]);
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId,
          message,
          history,
          selectedId: getSelectedId(),
          state: summarizeState(state, getActiveSlug()),
        }),
        signal: controller.signal,
      });

      const data: unknown = await res.json().catch(() => null);
      const record = typeof data === "object" && data !== null ? (data as Record<string, unknown>) : null;

      if (record && typeof record.plan === "string" && typeof record.used === "number" && typeof record.limit === "number") {
        setUsage({ plan: record.plan as PlanKey, used: record.used, limit: record.limit });
      }

      if (!res.ok || !record) {
        const errorText = typeof record?.error === "string" ? record.error : "Something went wrong. Please try again.";
        setMessages((prev) => [...prev, { id: newId("msg"), role: "assistant", content: errorText, error: true }]);
        return;
      }

      const actions = Array.isArray(record.actions) ? (record.actions as AiAction[]) : [];
      const reply = typeof record.reply === "string" ? record.reply : "";
      setMessages((prev) => [
        ...prev,
        {
          id: newId("msg"),
          role: "assistant",
          content: reply,
          ...(actions.length > 0 ? { actions, status: "pending" as const } : {}),
        },
      ]);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setMessages((prev) => [
        ...prev,
        {
          id: newId("msg"),
          role: "assistant",
          content: "Could not reach the AI. Check your connection and try again.",
          error: true,
        },
      ]);
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  }, []);

  const apply = useCallback(() => {
    const target = messagesRef.current.find((m) => m.status === "pending");
    if (!target?.actions) return;
    optionsRef.current.onApply(target.actions);
    setMessages((prev) => prev.map((m) => (m.id === target.id ? { ...m, status: "applied" as const } : m)));
  }, []);

  const discard = useCallback(() => {
    setMessages((prev) => prev.map((m) => (m.status === "pending" ? { ...m, status: "discarded" as const } : m)));
  }, []);

  const clear = useCallback(() => {
    abortRef.current?.abort();
    busyRef.current = false;
    setLoading(false);
    setMessages([]);
  }, []);

  const pendingMessage = messages.find((m) => m.status === "pending");
  const pending = pendingMessage?.actions ?? null;

  return { messages, loading, usage, pending, send, apply, discard, clear };
}

export type AiAssistant = ReturnType<typeof useAiAssistant>;