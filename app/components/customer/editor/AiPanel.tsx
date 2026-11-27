// path: app/components/customer/editor/AiPanel.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Send, Sparkles, X } from "lucide-react";
import { describeAction, isDestructive } from "@/lib/services/ai-actions";
import { PLANS } from "@/lib/services/plans";
import type { EditorState } from "@/app/components/customer/useEditorHistory";
import type { AiAssistant } from "@/app/components/customer/editor/useAiAssistant";

interface AiPanelProps {
  ai: AiAssistant;
  editorState: EditorState;
  activePage?: string;
}

const SUGGESTIONS = [
  "Create a complete website for my business",
  "Improve the selected section",
  "Suggest a better color palette",
  "Rewrite my hero text to be more engaging",
  "What can I do with my current plan?",
  "How do I add a gallery?",
];

export default function AiPanel({ ai, editorState, activePage }: AiPanelProps) {
  const { messages, loading, usage, send, apply, discard, clear } = ai;
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, loading]);

  const submit = (text: string) => {
    const value = text.trim();
    if (!value || loading) return;
    setInput("");
    void send(value);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-2 pb-3">
        <span className="inline-flex items-center gap-2 text-xs text-[#A1A1AA]">
          <Sparkles size={14} className="text-[#A78BFA]" />
          {usage ? (
            <>
              <span className="rounded-full border border-[#292932] bg-[#1C1C23] px-2 py-0.5">{PLANS[usage.plan].label}</span>
              {usage.used}/{usage.limit} messages today
            </>
          ) : (
            "AI design assistant"
          )}
        </span>
        {messages.length > 0 && (
          <button type="button" onClick={clear} className="text-xs text-[#A1A1AA] hover:text-[#FAFAFA]">
            New chat
          </button>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-1">
        {messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-sm text-[#A1A1AA]">
              Tell me about your business and I will design your website, or ask me to change anything in it. I can also
              explain how the editor works.
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((text) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => submit(text)}
                  className="rounded-full border border-[#292932] bg-[#1C1C23] px-3 py-1.5 text-xs text-left hover:border-[#8138F5] hover:bg-[#8138F5]/10"
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) => {
          const isUser = message.role === "user";
          return (
            <div key={message.id} className={isUser ? "flex justify-end" : "flex justify-start"}>
              <div
                className={`max-w-[92%] rounded-2xl px-3 py-2 text-sm whitespace-pre-line ${
                  isUser
                    ? "bg-[#8138F5] text-white"
                    : message.error
                      ? "border border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]"
                      : "border border-[#292932] bg-[#1C1C23]"
                }`}
              >
                {message.content}

                {message.actions && message.status === "pending" && (
                  <div className="mt-3 space-y-2 border-t border-[#292932] pt-3">
                    <p className="text-xs text-[#A78BFA]">Previewing on the canvas. Nothing is saved until you apply.</p>
                    <ul className="space-y-1 text-xs text-[#E4E4E7]">
                      {message.actions.map((action, index) => (
                        <li key={index} className="flex gap-2">
                          <span className="text-[#A78BFA]">•</span>
                          {describeAction(action, editorState, activePage ?? editorState.pages[0]?.slug ?? "home")}
                        </li>
                      ))}
                    </ul>
                    {isDestructive(message.actions) && (
                      <p className="text-xs text-[#F59E0B]">This replaces or deletes content. You can undo with Ctrl+Z.</p>
                    )}
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={apply}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-linear-to-r from-[#8138F5] to-[#A78BFA] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <Check size={14} />
                        Apply changes
                      </button>
                      <button
                        type="button"
                        onClick={discard}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs hover:bg-white/20"
                      >
                        <X size={14} />
                        Discard
                      </button>
                    </div>
                  </div>
                )}

                {message.status === "applied" && (
                  <p className="mt-2 text-xs text-[#22C55E]">Applied. Press Ctrl+Z to undo.</p>
                )}
                {message.status === "discarded" && message.actions && (
                  <p className="mt-2 text-xs text-[#A1A1AA]">Discarded.</p>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
            <span className="h-4 w-4 rounded-full border-2 border-white/20 border-t-[#A78BFA] animate-spin" />
            Thinking...
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        className="pt-3"
        onSubmit={(event) => {
          event.preventDefault();
          submit(input);
        }}
      >
        <div className="flex items-end gap-2 rounded-xl border border-[#292932] bg-[#09090B] p-2 focus-within:border-[#8138F5]">
          <textarea
            value={input}
            rows={2}
            maxLength={1000}
            placeholder="Describe what you want..."
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                submit(input);
              }
            }}
            className="flex-1 resize-none bg-transparent px-2 py-1 text-sm outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            title="Send"
            className="h-9 w-9 shrink-0 inline-flex items-center justify-center rounded-lg bg-[#8138F5] text-white disabled:opacity-40"
          >
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}