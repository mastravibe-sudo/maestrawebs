// path: app/components/admin/cms/SiteSettingsForm.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { getSiteSettings, updateSiteSettings } from "@/lib/services/cms.service";
import type { SiteSettings } from "@/types/cms";

export default function SiteSettingsForm() {
  const supabase = createClient();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getSiteSettings(supabase);
      setSettings(data);
    } catch (err) {
      console.error("Failed to load site settings:", err);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  const handleChange = (field: keyof SiteSettings, value: string) => {
    if (!settings) return;
    setSettings({ ...settings, [field]: value });
  };

  const handleSocialChange = (platform: string, value: string) => {
    if (!settings) return;
    setSettings({ ...settings, social_links: { ...settings.social_links, [platform]: value } });
  };

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    setMessage("");
    try {
      await updateSiteSettings(supabase, settings.id, {
        site_name: settings.site_name,
        logo_url: settings.logo_url,
        favicon_url: settings.favicon_url,
        contact_email: settings.contact_email,
        contact_phone: settings.contact_phone,
        address: settings.address,
        social_links: settings.social_links,
      });
      setMessage("Settings saved successfully.");
    } catch (err) {
      console.error("Failed to save site settings:", err);
      setMessage("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-gray-400">Loading settings...</p>;
  if (!settings) return <p className="text-red-400">Could not load site settings.</p>;

  const socialPlatforms = ["facebook", "instagram", "twitter", "linkedin"];

  return (
    <div className="bg-[#1a1a1a] rounded-3xl border border-gray-800 p-8 space-y-6 max-w-2xl">
      <div>
        <label className="block text-sm text-gray-400 mb-2">Site Name</label>
        <input
          className="w-full bg-[#252525] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
          value={settings.site_name}
          onChange={(e) => handleChange("site_name", e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm text-gray-400 mb-2">Logo URL</label>
        <input
          className="w-full bg-[#252525] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
          value={settings.logo_url ?? ""}
          onChange={(e) => handleChange("logo_url", e.target.value)}
          placeholder="https://..."
        />
      </div>

      <div>
        <label className="block text-sm text-gray-400 mb-2">Favicon URL</label>
        <input
          className="w-full bg-[#252525] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
          value={settings.favicon_url ?? ""}
          onChange={(e) => handleChange("favicon_url", e.target.value)}
          placeholder="https://..."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-gray-400 mb-2">Contact Email</label>
          <input
            className="w-full bg-[#252525] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
            value={settings.contact_email ?? ""}
            onChange={(e) => handleChange("contact_email", e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-2">Contact Phone</label>
          <input
            className="w-full bg-[#252525] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
            value={settings.contact_phone ?? ""}
            onChange={(e) => handleChange("contact_phone", e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm text-gray-400 mb-2">Address</label>
        <textarea
          className="w-full bg-[#252525] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-purple-500"
          rows={2}
          value={settings.address ?? ""}
          onChange={(e) => handleChange("address", e.target.value)}
        />
      </div>

      <div>
        <p className="text-sm text-gray-400 mb-3">Social Links</p>
        <div className="grid grid-cols-2 gap-4">
          {socialPlatforms.map((platform) => (
            <div key={platform}>
              <label className="block text-xs text-gray-500 mb-1 capitalize">{platform}</label>
              <input
                className="w-full bg-[#252525] border border-gray-700 rounded-xl px-4 py-2.5 outline-none focus:border-purple-500"
                value={settings.social_links[platform] ?? ""}
                onChange={(e) => handleSocialChange(platform, e.target.value)}
                placeholder="https://..."
              />
            </div>
          ))}
        </div>
      </div>

      {message && <p className={message.includes("Failed") ? "text-red-400" : "text-emerald-400"}>{message}</p>}

      <button onClick={handleSave} disabled={saving} className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 px-8 py-3.5 rounded-2xl font-semibold transition-all disabled:opacity-60">
        {saving ? "Saving..." : "Save Settings"}
      </button>
    </div>
  );
}