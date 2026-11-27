// path: app/components/customer/editor/PagesPanel.tsx
"use client";

import { Copy, FileText, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { SitePage } from "@/types/sites";

interface PagesPanelProps {
  pages: SitePage[];
  activeSlug: string;
  maxPages: number;
  onSwitch: (slug: string) => void;
  onAdd: (title: string) => void;
  onRename: (slug: string, title: string) => void;
  onDuplicate: (slug: string) => void;
  onDelete: (slug: string) => void;
}

const iconButton =
  "h-8 w-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent";

export default function PagesPanel({ pages, activeSlug, maxPages, onSwitch, onAdd, onRename, onDuplicate, onDelete }: PagesPanelProps) {
  const [title, setTitle] = useState("");
  const full = pages.length >= maxPages;

  const submit = () => {
    const clean = title.trim();
    if (!clean || full) return;
    onAdd(clean);
    setTitle("");
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") submit();
          }}
          placeholder="New page name (for example About)"
          maxLength={40}
          className="min-w-0 flex-1 rounded-lg border border-gray-800 bg-white/5 px-3 py-2 text-sm outline-none focus:border-purple-500"
        />
        <button
          type="button"
          onClick={submit}
          disabled={full || !title.trim()}
          className="flex items-center gap-1 rounded-lg bg-purple-600 px-3 text-sm font-semibold text-white hover:bg-purple-500 disabled:opacity-40"
        >
          <Plus size={16} />
          Add
        </button>
      </div>
      <p className="text-xs text-gray-500">
        {pages.length} of {maxPages} pages{full ? ". Page limit reached." : "."}
      </p>

      <div className="space-y-2">
        {pages.map((page, index) => {
          const active = page.slug === activeSlug;
          return (
            <div
              key={page.slug}
              className={`rounded-xl border p-2 ${active ? "border-purple-500 bg-purple-500/10" : "border-gray-800 bg-[#1a1a1a]"}`}
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Edit ${page.title}`}
                  onClick={() => onSwitch(page.slug)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-300 hover:bg-white/10"
                >
                  <FileText size={16} />
                </button>
                <input
                  value={page.title}
                  onChange={(event) => onRename(page.slug, event.target.value)}
                  onFocus={() => onSwitch(page.slug)}
                  maxLength={40}
                  aria-label="Page name"
                  className="min-w-0 flex-1 bg-transparent text-sm font-medium outline-none"
                />
                <button type="button" aria-label="Duplicate page" disabled={full} className={iconButton} onClick={() => onDuplicate(page.slug)}>
                  <Copy size={14} />
                </button>
                <button
                  type="button"
                  aria-label="Delete page"
                  disabled={index === 0 || pages.length <= 1}
                  className={`${iconButton} hover:text-red-400`}
                  onClick={() => onDelete(page.slug)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <p className="mt-1 pl-10 text-xs text-gray-500">
                {index === 0 ? "/ (home page)" : `/${page.slug}`} · {page.sections.length} sections
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}