// path: app/components/customer/CustomerDashboard.tsx
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Circle,
  Copy,
  CreditCard,
  Globe,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Search,
  Settings,
  X,
  type LucideIcon,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  SUBDOMAIN_PATTERN,
  createSiteFromTemplate,
  fetchActiveTemplates,
  fetchMySites,
  normalizeSubdomain,
} from "@/lib/services/sites.service";
import type { Site, SiteStatus, Template } from "@/types/sites";

type TabKey = "overview" | "sites" | "templates" | "domains" | "billing" | "settings";
type StatusFilter = "all" | SiteStatus;
type SortKey = "newest" | "oldest" | "name";

const NAV: Array<{ key: TabKey; label: string; Icon: LucideIcon }> = [
  { key: "overview", label: "Overview", Icon: LayoutDashboard },
  { key: "sites", label: "My Websites", Icon: Globe },
  { key: "templates", label: "Templates", Icon: LayoutTemplate },
  { key: "domains", label: "Domains", Icon: Globe },
  { key: "billing", label: "Billing", Icon: CreditCard },
  { key: "settings", label: "Settings", Icon: Settings },
];

const STATUS_STYLE: Record<SiteStatus, string> = {
  draft: "bg-yellow-500/15 text-yellow-300",
  published: "bg-green-500/15 text-green-300",
  suspended: "bg-red-500/15 text-red-300",
};

function timeAgo(iso: string): string {
  const seconds = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  return new Date(iso).toLocaleDateString();
}

function StatusBadge({ status }: { status: SiteStatus }) {
  return (
    <span className={`text-xs uppercase tracking-wide px-3 py-1 rounded-full ${STATUS_STYLE[status]}`}>{status}</span>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-[#1a1a1a] border border-gray-800 rounded-2xl p-5">
      <p className="text-sm text-gray-400">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  );
}

interface SiteCardProps {
  site: Site;
  templateName: string | null;
  onCopy: (site: Site) => void;
}

function SiteCard({ site, templateName, onCopy }: SiteCardProps) {
  return (
    <div className="bg-[#1a1a1a] border border-gray-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-3 mb-1">
          <p className="text-lg font-semibold truncate">{site.name}</p>
          <StatusBadge status={site.status} />
        </div>
        <p className="text-gray-400 text-sm truncate">{site.subdomain}.maestrawebs.com</p>
        <p className="text-gray-500 text-xs mt-1">
          {templateName ? `${templateName} template · ` : ""}Updated {timeAgo(site.updated_at)}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onCopy(site)}
          className="flex items-center gap-2 px-4 py-2 rounded-full text-sm bg-white/10 hover:bg-white/20"
        >
          <Copy size={14} />
          Copy link
        </button>
        <Link
          href={`/dashboard/sites/${site.id}`}
          className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-purple-600 to-blue-600 px-5 py-2 rounded-full"
        >
          <Pencil size={14} />
          Edit
        </Link>
      </div>
    </div>
  );
}

function TemplatePreview({ template }: { template: Template }) {
  const t = template.default_theme;
  return (
    <div className="rounded-xl overflow-hidden border border-gray-700" style={{ backgroundColor: t.backgroundColor }}>
      <div className="h-3 w-full" style={{ backgroundColor: t.primaryColor }} />
      <div className="p-4 space-y-2">
        <div className="h-3 w-2/3 rounded" style={{ backgroundColor: t.textColor, opacity: 0.85 }} />
        <div className="h-2 w-full rounded" style={{ backgroundColor: t.textColor, opacity: 0.3 }} />
        <div className="h-2 w-5/6 rounded" style={{ backgroundColor: t.textColor, opacity: 0.3 }} />
        <div className="h-5 w-16 rounded-full mt-2" style={{ backgroundColor: t.secondaryColor }} />
      </div>
    </div>
  );
}

interface CreateSiteModalProps {
  templates: Template[];
  initialTemplateId: string | null;
  onClose: () => void;
  onCreate: (template: Template, name: string, subdomain: string) => Promise<void>;
}

function CreateSiteModal({ templates, initialTemplateId, onClose, onCreate }: CreateSiteModalProps) {
  const [templateId, setTemplateId] = useState<string | null>(initialTemplateId ?? templates[0]?.id ?? null);
  const [name, setName] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const template = templates.find((item) => item.id === templateId) ?? null;
  const subdomainValid = SUBDOMAIN_PATTERN.test(subdomain);

  const handleName = (value: string) => {
    setName(value);
    if (!touched) setSubdomain(normalizeSubdomain(value.replace(/\s+/g, "-")));
  };

  const handleSubdomain = (value: string) => {
    setTouched(true);
    setSubdomain(normalizeSubdomain(value));
  };

  const submit = async () => {
    if (!template) {
      setError("Please choose a template.");
      return;
    }
    if (!name.trim()) {
      setError("Please enter a site name.");
      return;
    }
    if (!subdomainValid) {
      setError("Subdomain must be 3-30 characters: letters, numbers and hyphens only.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await onCreate(template, name, subdomain);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the website.");
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-[#141414] border border-gray-800 rounded-3xl w-full max-w-3xl max-h-[92vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-bold">Create a new website</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-2 rounded-lg hover:bg-white/10">
            <X size={20} />
          </button>
        </div>

        <p className="text-sm text-gray-400 mb-3">1. Choose a template</p>
        {templates.length === 0 ? (
          <p className="text-sm text-gray-500 mb-6">No templates are available yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            {templates.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTemplateId(item.id)}
                className={`text-left rounded-2xl p-4 border transition-all ${
                  templateId === item.id ? "border-purple-500 bg-purple-500/10" : "border-gray-800 hover:border-gray-600"
                }`}
              >
                <TemplatePreview template={item} />
                <p className="font-semibold mt-3">{item.name}</p>
                {item.description && <p className="text-xs text-gray-400 mt-1">{item.description}</p>}
              </button>
            ))}
          </div>
        )}

        <p className="text-sm text-gray-400 mb-3">2. Name your website</p>
        <div className="grid sm:grid-cols-2 gap-4 mb-2">
          <label className="block">
            <span className="text-xs text-gray-500 block mb-1">Site name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => handleName(e.target.value)}
              placeholder="My Bakery"
              className="w-full bg-[#111111] p-3 rounded-xl border border-gray-700 focus:border-purple-500 outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs text-gray-500 block mb-1">Subdomain</span>
            <input
              type="text"
              value={subdomain}
              onChange={(e) => handleSubdomain(e.target.value)}
              placeholder="my-bakery"
              className="w-full bg-[#111111] p-3 rounded-xl border border-gray-700 focus:border-purple-500 outline-none"
            />
          </label>
        </div>
        <p className={`text-xs mb-5 ${subdomain && !subdomainValid ? "text-yellow-400" : "text-gray-500"}`}>
          Your address: {subdomain || "your-name"}.maestrawebs.com
          {subdomain && !subdomainValid ? " (needs 3-30 letters, numbers or hyphens)" : ""}
        </p>

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20">
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={busy}
            className="px-8 py-3 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-blue-600 disabled:opacity-50"
          >
            {busy ? "Creating..." : "Create Website"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ComingSoon({ title, text }: { title: string; text: string }) {
  return (
    <div className="bg-[#1a1a1a] border border-dashed border-gray-700 rounded-2xl p-10 text-center">
      <span className="text-xs uppercase tracking-wide bg-white/10 px-3 py-1 rounded-full text-gray-300">Coming soon</span>
      <h3 className="text-xl font-bold mt-4 mb-2">{title}</h3>
      <p className="text-gray-400 text-sm max-w-md mx-auto">{text}</p>
    </div>
  );
}

export default function CustomerDashboard() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [tab, setTab] = useState<TabKey>("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [sites, setSites] = useState<Site[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [presetTemplateId, setPresetTemplateId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortKey>("newest");

  const load = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth/login");
        return;
      }

      setUserId(user.id);
      setEmail(user.email ?? "");

      const [mySites, activeTemplates] = await Promise.all([fetchMySites(supabase), fetchActiveTemplates(supabase)]);
      setSites(mySites);
      setTemplates(activeTemplates);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load your dashboard.");
    } finally {
      setLoading(false);
    }
  }, [supabase, router]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(timer);
  }, [notice]);

  const templateName = useCallback(
    (site: Site): string | null => templates.find((t) => t.id === site.template_id)?.name ?? null,
    [templates]
  );

  const openCreate = (templateId: string | null = null) => {
    setPresetTemplateId(templateId);
    setShowCreate(true);
  };

  const handleCreate = async (template: Template, name: string, subdomain: string) => {
    if (!userId) throw new Error("Please log in again.");
    const site = await createSiteFromTemplate(supabase, { ownerId: userId, template, name, subdomain });
    setSites((prev) => [site, ...prev]);
    setShowCreate(false);
    router.push(`/dashboard/sites/${site.id}`);
  };

  const handleCopy = async (site: Site) => {
    try {
      await navigator.clipboard.writeText(`https://${site.subdomain}.maestrawebs.com`);
      setNotice("Link copied");
    } catch {
      setNotice("Could not copy the link");
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/auth/login");
  };

  const goTo = (key: TabKey) => {
    setTab(key);
    setMenuOpen(false);
  };

  const draftCount = sites.filter((s) => s.status === "draft").length;
  const publishedCount = sites.filter((s) => s.status === "published").length;
  const edited = sites.some((s) => s.updated_at !== s.created_at);

  const filteredSites = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = sites.filter((s) => {
      const matchesText = !term || s.name.toLowerCase().includes(term) || s.subdomain.includes(term);
      const matchesStatus = statusFilter === "all" || s.status === statusFilter;
      return matchesText && matchesStatus;
    });
    return [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      const diff = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sort === "oldest" ? diff : -diff;
    });
  }, [sites, search, statusFilter, sort]);

  const checklist: Array<{ label: string; done: boolean; soon?: boolean }> = [
    { label: "Create your first website", done: sites.length > 0 },
    { label: "Edit your website content and design", done: edited },
    { label: "Publish your website", done: publishedCount > 0, soon: true },
    { label: "Connect your own domain", done: false, soon: true },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white p-8 space-y-4">
        <div className="h-10 w-64 rounded-xl bg-white/10 animate-pulse" />
        <div className="grid sm:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-white/10 animate-pulse" />
          ))}
        </div>
        <div className="h-24 rounded-2xl bg-white/10 animate-pulse" />
        <div className="h-24 rounded-2xl bg-white/10 animate-pulse" />
      </div>
    );
  }

  const siteList = (list: Site[]) => (
    <div className="space-y-3">
      {list.map((site) => (
        <SiteCard key={site.id} site={site} templateName={templateName(site)} onCopy={handleCopy} />
      ))}
    </div>
  );

  const emptyState = (
    <div className="bg-[#1a1a1a] border border-dashed border-gray-700 rounded-2xl p-12 text-center">
      <h3 className="text-xl font-bold mb-2">You have no websites yet</h3>
      <p className="text-gray-400 text-sm mb-6">Pick a template and your first website will be ready in a minute.</p>
      <button
        type="button"
        onClick={() => openCreate()}
        className="px-8 py-3 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-blue-600"
      >
        Create Website
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white lg:grid lg:grid-cols-[260px_1fr]">
      <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-gray-800 sticky top-0 z-30 bg-[#0a0a0a]">
        <span className="font-bold text-lg">Maestra Webs</span>
        <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-label="Menu" className="p-2 rounded-lg hover:bg-white/10">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <aside
        className={`${menuOpen ? "block" : "hidden"} lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen border-r border-gray-800 bg-[#0f0f0f] p-5`}
      >
        <p className="hidden lg:block font-bold text-xl mb-8">Maestra Webs</p>
        <nav className="space-y-1 flex-1">
          {NAV.map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => goTo(key)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                tab === key ? "bg-white/10 text-white" : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>
        <div className="border-t border-gray-800 pt-4 mt-4">
          <p className="text-xs text-gray-500 truncate mb-3">{email}</p>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="p-6 lg:p-10 min-w-0">
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        {tab === "overview" && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold">Welcome back</h1>
                <p className="text-gray-400 text-sm mt-1">Here is what is happening with your websites.</p>
              </div>
              <button
                type="button"
                onClick={() => openCreate()}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-blue-600"
              >
                <Plus size={18} />
                New Website
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <StatCard label="Total websites" value={sites.length} />
              <StatCard label="Drafts" value={draftCount} />
              <StatCard label="Published" value={publishedCount} />
            </div>

            <div className="grid xl:grid-cols-[1fr_360px] gap-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold">Recent websites</h2>
                  {sites.length > 3 && (
                    <button type="button" onClick={() => goTo("sites")} className="text-sm text-purple-400 hover:underline">
                      View all
                    </button>
                  )}
                </div>
                {sites.length === 0 ? emptyState : siteList([...sites].slice(0, 3))}
              </div>

              <div className="bg-[#1a1a1a] border border-gray-800 rounded-2xl p-5 h-fit">
                <h2 className="text-lg font-bold mb-4">Getting started</h2>
                <ul className="space-y-3">
                  {checklist.map((item) => (
                    <li key={item.label} className="flex items-start gap-3 text-sm">
                      {item.done ? (
                        <CheckCircle2 size={18} className="text-green-400 shrink-0 mt-0.5" />
                      ) : (
                        <Circle size={18} className="text-gray-600 shrink-0 mt-0.5" />
                      )}
                      <span className={item.done ? "text-gray-400 line-through" : "text-gray-200"}>
                        {item.label}
                        {item.soon && !item.done ? <span className="text-xs text-gray-500"> (coming soon)</span> : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {tab === "sites" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="text-3xl font-bold">My Websites</h1>
              <button
                type="button"
                onClick={() => openCreate()}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-blue-600"
              >
                <Plus size={18} />
                New Website
              </button>
            </div>

            {sites.length > 0 && (
              <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by name or subdomain"
                    className="w-full bg-[#1a1a1a] pl-11 pr-4 py-3 rounded-xl border border-gray-800 focus:border-purple-500 outline-none"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                  className="bg-[#1a1a1a] px-4 py-3 rounded-xl border border-gray-800 outline-none"
                >
                  <option value="all">All statuses</option>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="suspended">Suspended</option>
                </select>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="bg-[#1a1a1a] px-4 py-3 rounded-xl border border-gray-800 outline-none"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="name">Name (A-Z)</option>
                </select>
              </div>
            )}

            {sites.length === 0 ? (
              emptyState
            ) : filteredSites.length === 0 ? (
              <p className="text-gray-500 text-sm">No websites match your search.</p>
            ) : (
              siteList(filteredSites)
            )}
          </div>
        )}

        {tab === "templates" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">Templates</h1>
              <p className="text-gray-400 text-sm mt-1">Choose a starting point. You can change everything later in the editor.</p>
            </div>
            {templates.length === 0 ? (
              <p className="text-gray-500 text-sm">No templates are available yet.</p>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {templates.map((template) => (
                  <div key={template.id} className="bg-[#1a1a1a] border border-gray-800 rounded-2xl p-5">
                    <TemplatePreview template={template} />
                    <p className="font-semibold mt-4">{template.name}</p>
                    {template.description && <p className="text-sm text-gray-400 mt-1">{template.description}</p>}
                    <button
                      type="button"
                      onClick={() => openCreate(template.id)}
                      className="mt-4 w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold bg-white/10 hover:bg-white/20"
                    >
                      <Check size={16} />
                      Use this template
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "domains" && (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold">Domains</h1>
            <ComingSoon
              title="Connect your own domain"
              text="Soon you will be able to use your own address, like www.yourbusiness.com, instead of a maestrawebs.com subdomain."
            />
          </div>
        )}

        {tab === "billing" && (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold">Billing</h1>
            <ComingSoon
              title="Plans and payments"
              text="Plans, invoices and payment methods will appear here before publishing is switched on."
            />
          </div>
        )}

        {tab === "settings" && (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold">Settings</h1>
            <div className="bg-[#1a1a1a] border border-gray-800 rounded-2xl p-6 max-w-xl">
              <p className="text-sm text-gray-400 mb-1">Account email</p>
              <p className="font-semibold mb-6 break-all">{email}</p>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-red-500/20 text-red-300 hover:bg-red-500/30"
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          </div>
        )}
      </main>

      {notice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1f1f1f] border border-gray-700 px-5 py-3 rounded-xl text-sm shadow-lg">
          {notice}
        </div>
      )}

      {showCreate && (
        <CreateSiteModal
          templates={templates}
          initialTemplateId={presetTemplateId}
          onClose={() => setShowCreate(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  );
}