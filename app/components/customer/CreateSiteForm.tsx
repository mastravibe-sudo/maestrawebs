// path: app/components/customer/CreateSiteForm.tsx
"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { createSiteFromTemplate, normalizeSubdomain } from "@/lib/services/sites.service";
import type { Template } from "@/types/sites";

interface CreateSiteFormProps {
  userId: string;
  templates: Template[];
  onCreated: () => void;
}

export default function CreateSiteForm({ userId, templates, onCreated }: CreateSiteFormProps) {
  const supabase = useMemo(() => createClient(), []);

  const [templateId, setTemplateId] = useState(templates[0]?.id ?? "");
  const [name, setName] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    setError("");
    const template = templates.find((t) => t.id === templateId);

    if (!template) {
      setError("Please choose a template.");
      return;
    }
    if (!name.trim()) {
      setError("Please enter a site name.");
      return;
    }

    setLoading(true);
    try {
      await createSiteFromTemplate(supabase, { ownerId: userId, template, name, subdomain });
      setName("");
      setSubdomain("");
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the site.");
    } finally {
      setLoading(false);
    }
  };

  if (templates.length === 0) {
    return <p className="text-gray-400">No templates are available yet.</p>;
  }

  return (
    <div className="bg-[#1a1a1a] border border-gray-800 rounded-2xl p-8">
      <h3 className="text-2xl font-bold mb-6">Create a new website</h3>

      <p className="text-sm text-gray-400 mb-3">Choose a template</p>
      <div className="grid gap-3 mb-6">
        {templates.map((template) => (
          <button
            key={template.id}
            type="button"
            onClick={() => setTemplateId(template.id)}
            className={`text-left p-4 rounded-xl border transition-all ${
              templateId === template.id
                ? "border-purple-500 bg-purple-500/10"
                : "border-gray-700 hover:border-gray-500"
            }`}
          >
            <p className="font-semibold">{template.name}</p>
            {template.description && <p className="text-sm text-gray-400 mt-1">{template.description}</p>}
          </button>
        ))}
      </div>

      <input
        type="text"
        placeholder="Site name (e.g. Ali's Bakery)"
        className="w-full bg-[#252525] p-4 rounded-xl border border-gray-700 focus:border-purple-500 outline-none mb-4"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <div className="flex items-center gap-2 mb-4">
        <input
          type="text"
          placeholder="subdomain"
          className="flex-1 bg-[#252525] p-4 rounded-xl border border-gray-700 focus:border-purple-500 outline-none"
          value={subdomain}
          onChange={(e) => setSubdomain(normalizeSubdomain(e.target.value))}
        />
        <span className="text-gray-400">.maestrawebs.com</span>
      </div>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <button
        onClick={handleCreate}
        disabled={loading}
        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 py-4 rounded-xl font-semibold text-lg transition-all disabled:opacity-60"
      >
        {loading ? "Creating..." : "Create Website"}
      </button>
    </div>
  );
}