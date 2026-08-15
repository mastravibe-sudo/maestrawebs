// path: app/components/admin/cms/PageSectionsManager.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { getPageSections, upsertPageSection, deletePageSection } from "@/lib/services/cms.service";
import type { PageSection, PageKey } from "@/types/cms";

interface PageSectionsManagerProps {
  page: PageKey;
}

export default function PageSectionsManager({ page }: PageSectionsManagerProps) {
  const supabase = createClient();
  const [sections, setSections] = useState<PageSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftKey, setDraftKey] = useState("");
  const [draftContent, setDraftContent] = useState("{}");
  const [draftOrder, setDraftOrder] = useState(0);
  const [draftActive, setDraftActive] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getPageSections(supabase, page);
      setSections(data);
    } catch (err) {
      console.error("Failed to load sections:", err);
    } finally {
      setLoading(false);
    }
  }, [supabase, page]);

  useEffect(() => {
    load();
  }, [load]);

  const startNew = () => {
    setEditingId("__new__");
    setDraftKey("");
    setDraftContent("{}");
    setDraftOrder(sections.length);
    setDraftActive(true);
    setError("");
  };

  const startEdit = (section: PageSection) => {
    setEditingId(section.id);
    setDraftKey(section.section_key);
    setDraftContent(JSON.stringify(section.content, null, 2));
    setDraftOrder(section.sort_order);
    setDraftActive(section.is_active);
    setError("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setError("");
  };

  const handleSave = async () => {
    let parsedContent: Record<string, unknown>;
    try {
      parsedContent = JSON.parse(draftContent);
    } catch {
      setError("Content must be valid JSON.");
      return;
    }
    if (!draftKey.trim()) {
      setError("Section key is required.");
      return;
    }

    try {
      await upsertPageSection(supabase, {
        id: editingId !== "__new__" ? (editingId ?? undefined) : undefined,
        page,
        section_key: draftKey.trim(),
        content: parsedContent,
        sort_order: draftOrder,
        is_active: draftActive,
      });
      setEditingId(null);
      load();
    } catch (err) {
      console.error("Failed to save section:", err);
      setError(err instanceof Error ? err.message : "Failed to save section.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this section?")) return;
    try {
      await deletePageSection(supabase, id);
      load();
    } catch (err) {
      console.error("Failed to delete section:", err);
    }
  };

  if (loading) return <p className="text-gray-400">Loading sections...</p>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold capitalize">{page} Sections</h3>
        <button onClick={startNew} className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-2xl font-medium transition-all">
          + New Section
        </button>
      </div>

      {editingId && (
        <div className="bg-[#1a1a1a] rounded-3xl border border-purple-500/30 p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Section Key</label>
              <input
                className="w-full bg-[#252525] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="e.g. hero, cta, intro"
                disabled={editingId !== "__new__"}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Sort Order</label>
              <input
                type="number"
                className="w-full bg-[#252525] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
                value={draftOrder}
                onChange={(e) => setDraftOrder(Number(e.target.value))}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Content (JSON)</label>
            <textarea
              className="w-full bg-[#252525] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500 font-mono text-sm"
              rows={10}
              value={draftContent}
              onChange={(e) => setDraftContent(e.target.value)}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-400">
            <input type="checkbox" checked={draftActive} onChange={(e) => setDraftActive(e.target.checked)} />
            Active (visible on the live site)
          </label>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex gap-4">
            <button onClick={handleSave} className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 px-6 py-3 rounded-2xl font-semibold transition-all">
              Save
            </button>
            <button onClick={cancelEdit} className="bg-gray-800 hover:bg-gray-700 px-6 py-3 rounded-2xl font-semibold transition-all">
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {sections.length === 0 ? (
          <p className="text-gray-500">No sections yet.</p>
        ) : (
          sections.map((section) => (
            <div key={section.id} className="bg-[#1a1a1a] rounded-2xl border border-gray-800 p-5 flex justify-between items-center">
              <div>
                <p className="font-semibold">
                  {section.section_key} <span className="text-xs text-gray-500">(order: {section.sort_order})</span>
                </p>
                <span className={`inline-block mt-1 px-3 py-0.5 rounded-full text-xs ${section.is_active ? "bg-emerald-500/20 text-emerald-400" : "bg-gray-500/20 text-gray-400"}`}>
                  {section.is_active ? "ACTIVE" : "INACTIVE"}
                </span>
              </div>
              <div className="space-x-4">
                <button onClick={() => startEdit(section)} className="text-blue-400 hover:text-blue-500 font-medium">
                  Edit
                </button>
                <button onClick={() => handleDelete(section.id)} className="text-red-400 hover:text-red-500 font-medium">
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}