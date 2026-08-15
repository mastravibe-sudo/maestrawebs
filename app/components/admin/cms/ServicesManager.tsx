// path: app/components/admin/cms/ServicesManager.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { getAllServices, upsertService, deleteService, slugify } from "@/lib/services/catalog.service";
import type { Service } from "@/types/cms";
import ImageUpload from "@/app/components/admin/ImageUpload";

export default function ServicesManager() {
  const supabase = createClient();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftSlug, setDraftSlug] = useState("");
  const [draftDescription, setDraftDescription] = useState("");
  const [draftIcon, setDraftIcon] = useState("");
  const [draftOrder, setDraftOrder] = useState(0);
  const [draftActive, setDraftActive] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllServices(supabase);
      setServices(data);
    } catch (err) {
      console.error("Failed to load services:", err);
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
    setDraftDescription("");
    setDraftIcon("");
    setDraftOrder(services.length);
    setDraftActive(true);
    setError("");
  };

  const startEdit = (service: Service) => {
    setEditingId(service.id);
    setDraftTitle(service.title);
    setDraftSlug(service.slug);
    setDraftDescription(service.short_description ?? "");
    setDraftIcon(service.icon_url ?? "");
    setDraftOrder(service.sort_order);
    setDraftActive(service.is_active);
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
      await upsertService(supabase, {
        id: editingId !== "__new__" ? (editingId ?? undefined) : undefined,
        title: draftTitle.trim(),
        slug: draftSlug.trim(),
        short_description: draftDescription.trim() || null,
        icon_url: draftIcon || null,
        content: {},
        sort_order: draftOrder,
        is_active: draftActive,
      });
      setEditingId(null);
      load();
    } catch (err) {
      console.error("Failed to save service:", err);
      setError(err instanceof Error ? err.message : "Failed to save service.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this service?")) return;
    try {
      await deleteService(supabase, id);
      load();
    } catch (err) {
      console.error("Failed to delete service:", err);
    }
  };

  if (loading) return <p className="text-gray-400">Loading services...</p>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-4xl font-bold">Services</h2>
        <button onClick={startNew} className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-2xl font-medium transition-all">
          + New Service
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
            <label className="block text-sm text-gray-400 mb-2">Short Description</label>
            <textarea
              className="w-full bg-[#252525] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
              rows={3}
              value={draftDescription}
              onChange={(e) => setDraftDescription(e.target.value)}
            />
          </div>

          <ImageUpload value={draftIcon || null} onChange={setDraftIcon} folder="services" label="Icon / Image" />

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

      <div className="space-y-3">
        {services.length === 0 ? (
          <p className="text-gray-500">No services yet.</p>
        ) : (
          services.map((service) => (
            <div key={service.id} className="bg-[#1a1a1a] rounded-2xl border border-gray-800 p-5 flex justify-between items-center">
              <div className="flex items-center gap-4">
                {service.icon_url && (
                  <img src={service.icon_url} alt={service.title} className="w-12 h-12 object-cover rounded-xl" />
                )}
                <div>
                  <p className="font-semibold">{service.title}</p>
                  <p className="text-xs text-gray-500">/{service.slug}</p>
                </div>
                <span className={`px-3 py-0.5 rounded-full text-xs ${service.is_active ? "bg-emerald-500/20 text-emerald-400" : "bg-gray-500/20 text-gray-400"}`}>
                  {service.is_active ? "ACTIVE" : "INACTIVE"}
                </span>
              </div>
              <div className="space-x-4">
                <button onClick={() => startEdit(service)} className="text-blue-400 hover:text-blue-500 font-medium">
                  Edit
                </button>
                <button onClick={() => handleDelete(service.id)} className="text-red-400 hover:text-red-500 font-medium">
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