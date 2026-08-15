// path: app/components/admin/cms/ProjectsManager.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { getAllProjects, upsertProject, deleteProject, slugify } from "@/lib/services/catalog.service";
import type { Project } from "@/types/cms";
import ImageUpload from "@/app/components/admin/ImageUpload";

export default function ProjectsManager() {
  const supabase = createClient();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftSlug, setDraftSlug] = useState("");
  const [draftCategory, setDraftCategory] = useState("");
  const [draftDescription, setDraftDescription] = useState("");
  const [draftCover, setDraftCover] = useState("");
  const [draftOrder, setDraftOrder] = useState(0);
  const [draftActive, setDraftActive] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllProjects(supabase);
      setProjects(data);
    } catch (err) {
      console.error("Failed to load projects:", err);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  const startNew = () => {
    setEditingId("__new__");
    setDraftTitle("");
    setDraftSlug("");
    setDraftCategory("");
    setDraftDescription("");
    setDraftCover("");
    setDraftOrder(projects.length);
    setDraftActive(true);
    setError("");
  };

  const startEdit = (project: Project) => {
    setEditingId(project.id);
    setDraftTitle(project.title);
    setDraftSlug(project.slug);
    setDraftCategory(project.category ?? "");
    setDraftDescription(project.short_description ?? "");
    setDraftCover(project.cover_image_url ?? "");
    setDraftOrder(project.sort_order);
    setDraftActive(project.is_active);
    setError("");
  };

  const cancelEdit = () => setEditingId(null);

  const handleTitleChange = (title: string) => {
    setDraftTitle(title);
    if (editingId === "__new__") {
      setDraftSlug(slugify(title));
    }
  };

  const handleSave = async () => {
    if (!draftTitle.trim() || !draftSlug.trim()) {
      setError("Title and slug are required.");
      return;
    }
    try {
      await upsertProject(supabase, {
        id: editingId !== "__new__" ? (editingId ?? undefined) : undefined,
        title: draftTitle.trim(),
        slug: draftSlug.trim(),
        category: draftCategory.trim() || null,
        cover_image_url: draftCover || null,
        short_description: draftDescription.trim() || null,
        content: {},
        sort_order: draftOrder,
        is_active: draftActive,
      });
      setEditingId(null);
      load();
    } catch (err) {
      console.error("Failed to save project:", err);
      setError(err instanceof Error ? err.message : "Failed to save project.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this project?")) return;
    try {
      await deleteProject(supabase, id);
      load();
    } catch (err) {
      console.error("Failed to delete project:", err);
    }
  };

  if (loading) return <p className="text-gray-400">Loading projects...</p>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-4xl font-bold">Projects</h2>
        <button onClick={startNew} className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-2xl font-medium transition-all">
          + New Project
        </button>
      </div>

      {editingId && (
        <div className="bg-[#1a1a1a] rounded-3xl border border-purple-500/30 p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Title</label>
              <input
                className="w-full bg-[#252525] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
                value={draftTitle}
                onChange={(e) => handleTitleChange(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Slug</label>
              <input
                className="w-full bg-[#252525] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
                value={draftSlug}
                onChange={(e) => setDraftSlug(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Category</label>
            <input
              className="w-full bg-[#252525] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
              value={draftCategory}
              onChange={(e) => setDraftCategory(e.target.value)}
              placeholder="e.g. Business Website, Ecommerce"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Short Description</label>
            <textarea
              className="w-full bg-[#252525] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
              rows={3}
              value={draftDescription}
              onChange={(e) => setDraftDescription(e.target.value)}
            />
          </div>

          <ImageUpload value={draftCover || null} onChange={setDraftCover} folder="projects" label="Cover Image" />

          <div>
            <label className="block text-sm text-gray-400 mb-2">Sort Order</label>
            <input
              type="number"
              className="w-full max-w-[150px] bg-[#252525] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
              value={draftOrder}
              onChange={(e) => setDraftOrder(Number(e.target.value))}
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

      <div className="grid grid-cols-2 gap-4">
        {projects.length === 0 ? (
          <p className="text-gray-500">No projects yet.</p>
        ) : (
          projects.map((project) => (
            <div key={project.id} className="bg-[#1a1a1a] rounded-2xl border border-gray-800 p-5">
              {project.cover_image_url && (
                <img src={project.cover_image_url} alt={project.title} className="w-full h-32 object-cover rounded-xl mb-3" />
              )}
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold">{project.title}</p>
                  <p className="text-xs text-gray-500">
                    /{project.slug} {project.category ? `· ${project.category}` : ""}
                  </p>
                  <span className={`inline-block mt-2 px-3 py-0.5 rounded-full text-xs ${project.is_active ? "bg-emerald-500/20 text-emerald-400" : "bg-gray-500/20 text-gray-400"}`}>
                    {project.is_active ? "ACTIVE" : "INACTIVE"}
                  </span>
                </div>
                <div className="space-x-3 text-right">
                  <button onClick={() => startEdit(project)} className="text-blue-400 hover:text-blue-500 font-medium text-sm">
                    Edit
                  </button>
                  <br />
                  <button onClick={() => handleDelete(project.id)} className="text-red-400 hover:text-red-500 font-medium text-sm">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}