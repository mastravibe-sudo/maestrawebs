// path: app/components/customer/CustomerDashboard.tsx
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Activity,
  BarChart3,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Globe,
  Image as ImageIcon,
  LayoutGrid,
  LayoutTemplate,
  List,
  LogOut,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Wrench,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isTransientSupabaseError } from "@/lib/supabase/errors";
import {
  SUBDOMAIN_PATTERN,
  createSiteFromTemplate,
  fetchActiveTemplates,
  fetchMySites,
  normalizeSubdomain,
} from "@/lib/services/sites.service";
import { getString } from "@/lib/services/site-sections";
import { resolveSectionTheme, sectionBackground } from "@/lib/services/site-theme";
import { readableOn } from "@/lib/utils/color";
import type { Site, SiteStatus, Template } from "@/types/sites";

type TabKey = "overview" | "sites" | "templates" | "ai" | "domains" | "billing" | "settings";
type StatusFilter = "all" | SiteStatus;
type SortKey = "newest" | "oldest" | "name";
type ViewMode = "grid" | "list";

const TAB_KEYS: TabKey[] = ["overview", "sites", "templates", "ai", "domains", "billing", "settings"];
const VIEW_KEY = "maestra.dashboard.view";

const STATUS_STYLE: Record<SiteStatus, string> = {
  draft: "bg-yellow-500/15 text-yellow-300 border-yellow-500/20",
  published: "bg-green-500/15 text-green-300 border-green-500/20",
  suspended: "bg-red-500/15 text-red-300 border-red-500/20",
};

const card = "rounded-2xl border border-white/8 bg-[#12121a]";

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
  return <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wide ${STATUS_STYLE[status]}`}>{status}</span>;
}

/** A small preview drawn from the site's real theme and its first hero section. */
function SiteThumbnail({ site }: { site: Site }) {
  const page = site.draft_content?.pages?.[0];
  const hero = page?.sections.find((section) => section.type === "hero" && !section.hidden) ?? page?.sections.find((section) => !section.hidden);
  const theme = resolveSectionTheme(site.theme, hero?.style);
  const background = sectionBackground(hero?.style) ?? theme.backgroundColor;
  const headline = (hero ? getString(hero.content, "headline") : "") || site.name;
  const button = (hero ? getString(hero.content, "buttonText") : "") || "Learn more";

  return (
    <div className="flex h-full w-full flex-col overflow-hidden" style={{ background }}>
      <div className="flex items-center justify-between px-3 py-1.5" style={{ backgroundColor: site.theme.backgroundColor }}>
        <span className="truncate text-[9px] font-semibold" style={{ color: site.theme.primaryColor }}>
          {site.name}
        </span>
        <span className="flex gap-1">
          <span className="h-1 w-4 rounded-full opacity-40" style={{ backgroundColor: site.theme.textColor }} />
          <span className="h-1 w-4 rounded-full opacity-40" style={{ backgroundColor: site.theme.textColor }} />
        </span>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center">
        <p className="line-clamp-2 text-sm font-bold leading-tight" style={{ color: theme.secondaryColor, fontFamily: `"${theme.fontHeading}", system-ui, sans-serif` }}>
          {headline}
        </p>
        <span className="rounded-full px-3 py-1 text-[9px] font-semibold" style={{ backgroundColor: theme.primaryColor, color: readableOn(theme.primaryColor) }}>
          {button}
        </span>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, hint, soon }: { icon: LucideIcon; label: string; value: string; hint: string; soon?: boolean }) {
  return (
    <div className={`${card} p-5`}>
      <div className="flex items-center justify-between">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300">
          <Icon size={18} />
        </span>
        {soon && <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-medium text-gray-500">Coming soon</span>}
      </div>
      <p className="mt-4 text-sm text-gray-400">{label}</p>
      <p className="mt-0.5 text-3xl font-bold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-gray-500">{hint}</p>
    </div>
  );
}

interface SiteItemProps {
  site: Site;
  templateName: string | null;
  view: ViewMode;
  menuOpen: boolean;
  onMenu: (open: boolean) => void;
  onCopy: (site: Site) => void;
}

function SiteItem({ site, templateName, view, menuOpen, onMenu, onCopy }: SiteItemProps) {
  const menu = (
    <div className="relative">
      <button
        type="button"
        aria-label="More options"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={() => onMenu(!menuOpen)}
        className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
      >
        <MoreHorizontal size={16} />
      </button>
      {menuOpen && (
        <div role="menu" className="absolute right-0 z-20 mt-1 w-52 overflow-hidden rounded-xl border border-white/10 bg-[#171722] py-1 shadow-2xl">
          <Link role="menuitem" href={`/dashboard/sites/${site.id}`} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-300 hover:bg-white/5 hover:text-white">
            <Pencil size={14} /> Edit website
          </Link>
          <Link role="menuitem" href={`/dashboard/sites/${site.id}?panel=ai`} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-300 hover:bg-white/5 hover:text-white">
            <Sparkles size={14} /> Open AI assistant
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onMenu(false);
              onCopy(site);
            }}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-gray-300 hover:bg-white/5 hover:text-white"
          >
            <Copy size={14} /> Copy website link
          </button>
        </div>
      )}
    </div>
  );

  const meta = (
    <p className="truncate text-xs text-gray-500">
      {templateName ? `${templateName} template · ` : ""}Updated {timeAgo(site.updated_at)}
    </p>
  );

  if (view === "list") {
    return (
      <div className={`${card} flex items-center gap-4 p-3`}>
        <div className="hidden h-16 w-28 shrink-0 overflow-hidden rounded-lg border border-white/8 sm:block">
          <SiteThumbnail site={site} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate font-semibold">{site.name}</p>
            <StatusBadge status={site.status} />
          </div>
          <p className="truncate text-sm text-gray-400">{site.subdomain}.maestrawebs.com</p>
          {meta}
        </div>
        <Link href={`/dashboard/sites/${site.id}`} className="flex items-center gap-2 rounded-xl bg-linear-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-semibold">
          <Pencil size={14} /> Edit
        </Link>
        {menu}
      </div>
    );
  }

  return (
    <div className={`${card} group overflow-hidden transition-colors hover:border-purple-500/40`}>
      <Link href={`/dashboard/sites/${site.id}`} className="relative block aspect-[16/10] overflow-hidden border-b border-white/8" aria-label={`Edit ${site.name}`}>
        <SiteThumbnail site={site} />
        <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm font-semibold opacity-0 transition-opacity group-hover:opacity-100">Edit website</span>
      </Link>
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-semibold">{site.name}</p>
            <p className="truncate text-sm text-gray-400">{site.subdomain}.maestrawebs.com</p>
          </div>
          <StatusBadge status={site.status} />
        </div>
        {meta}
        <div className="flex items-center gap-2">
          <Link href={`/dashboard/sites/${site.id}`} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-semibold">
            <Pencil size={14} /> Edit
          </Link>
          <button type="button" onClick={() => onCopy(site)} className="flex items-center gap-2 rounded-xl bg-white/8 px-3 py-2 text-sm hover:bg-white/15">
            <Copy size={14} /> Copy link
          </button>
          {menu}
        </div>
      </div>
    </div>
  );
}

function TemplatePreview({ template }: { template: Template }) {
  const t = template.default_theme;
  return (
    <div className="overflow-hidden rounded-xl border border-gray-700" style={{ backgroundColor: t.backgroundColor }}>
      <div className="h-3 w-full" style={{ backgroundColor: t.primaryColor }} />
      <div className="space-y-2 p-4">
        <div className="h-3 w-2/3 rounded" style={{ backgroundColor: t.textColor, opacity: 0.85 }} />
        <div className="h-2 w-full rounded" style={{ backgroundColor: t.textColor, opacity: 0.3 }} />
        <div className="h-2 w-5/6 rounded" style={{ backgroundColor: t.textColor, opacity: 0.3 }} />
        <div className="mt-2 h-5 w-16 rounded-full" style={{ backgroundColor: t.secondaryColor }} />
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/10 bg-[#12121a] p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Create a new website</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 hover:bg-white/10">
            <X size={20} />
          </button>
        </div>

        <p className="mb-3 text-sm text-gray-400">1. Choose a template</p>
        {templates.length === 0 ? (
          <p className="mb-6 text-sm text-gray-500">No templates are available yet.</p>
        ) : (
          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            {templates.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTemplateId(item.id)}
                className={`rounded-2xl border p-4 text-left transition-all ${
                  templateId === item.id ? "border-purple-500 bg-purple-500/10" : "border-gray-800 hover:border-gray-600"
                }`}
              >
                <TemplatePreview template={item} />
                <p className="mt-3 font-semibold">{item.name}</p>
                {item.description && <p className="mt-1 text-xs text-gray-400">{item.description}</p>}
              </button>
            ))}
          </div>
        )}

        <p className="mb-3 text-sm text-gray-400">2. Name your website</p>
        <div className="mb-2 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs text-gray-500">Site name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => handleName(e.target.value)}
              placeholder="My Bakery"
              className="w-full rounded-xl border border-gray-700 bg-[#0e0e14] p-3 outline-none focus:border-purple-500"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-gray-500">Subdomain</span>
            <input
              type="text"
              value={subdomain}
              onChange={(e) => handleSubdomain(e.target.value)}
              placeholder="my-bakery"
              className="w-full rounded-xl border border-gray-700 bg-[#0e0e14] p-3 outline-none focus:border-purple-500"
            />
          </label>
        </div>
        <p className={`mb-5 text-xs ${subdomain && !subdomainValid ? "text-yellow-400" : "text-gray-500"}`}>
          Your address: {subdomain || "your-name"}.maestrawebs.com
          {subdomain && !subdomainValid ? " (needs 3-30 letters, numbers or hyphens)" : ""}
        </p>

        {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-xl bg-white/10 px-6 py-3 hover:bg-white/20">
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={busy}
            className="rounded-xl bg-linear-to-r from-purple-600 to-blue-600 px-8 py-3 font-semibold disabled:opacity-50"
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
    <div className="rounded-2xl border border-dashed border-gray-700 bg-[#12121a] p-10 text-center">
      <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-wide text-gray-300">Coming soon</span>
      <h3 className="mb-2 mt-4 text-xl font-bold">{title}</h3>
      <p className="mx-auto max-w-md text-sm text-gray-400">{text}</p>
    </div>
  );
}

interface CustomerDashboardProps {
  /** Messages the customer used today. null when it could not be read. */
  aiUsed?: number | null;
  aiLimit?: number | null;
}

export default function CustomerDashboard({ aiUsed = null, aiLimit = null }: CustomerDashboardProps) {
  const router = useRouter();
  const params = useSearchParams();
  const supabase = useMemo(() => createClient(), []);

  const tabParam = params.get("tab");
  const tab: TabKey = TAB_KEYS.includes(tabParam as TabKey) ? (tabParam as TabKey) : "overview";
  const wantsCreate = params.get("create") === "1";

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
  const [view, setView] = useState<ViewMode>("grid");
  const [menuSiteId, setMenuSiteId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError("");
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
      setError(
        isTransientSupabaseError(err)
          ? "Could not reach the server. Check your connection and try again."
          : err instanceof Error
            ? err.message
            : "Failed to load your dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [supabase, router]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(VIEW_KEY) === "list") setView("list");
    } catch {
      // storage can be blocked
    }
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const openCreate = useCallback((templateId: string | null = null) => {
    setPresetTemplateId(templateId);
    setShowCreate(true);
  }, []);

  // The sidebar's "Create Website" link opens the form (?create=1) and then cleans the address.
  useEffect(() => {
    if (!wantsCreate || loading) return;
    openCreate();
    router.replace(tab === "overview" ? "/dashboard" : `/dashboard?tab=${tab}`);
  }, [wantsCreate, loading, openCreate, router, tab]);

  const goTo = (key: TabKey) => router.push(key === "overview" ? "/dashboard" : `/dashboard?tab=${key}`);

  const changeView = (next: ViewMode) => {
    setView(next);
    try {
      window.localStorage.setItem(VIEW_KEY, next);
    } catch {
      // ignore
    }
  };

  const templateName = useCallback((site: Site): string | null => templates.find((t) => t.id === site.template_id)?.name ?? null, [templates]);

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
      setNotice(site.status === "published" ? "Link copied" : "Link copied. This website is not published yet, so the link will not open until you publish it.");
    } catch {
      setNotice("Could not copy the link");
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/auth/login");
  };

  const draftCount = sites.filter((s) => s.status === "draft").length;
  const publishedCount = sites.filter((s) => s.status === "published").length;
  const edited = sites.some((s) => new Date(s.updated_at).getTime() - new Date(s.created_at).getTime() > 60_000);
  const latestSite = useMemo(() => [...sites].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())[0] ?? null, [sites]);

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

  const activity = useMemo(() => {
    const events: Array<{ id: string; text: string; at: string }> = [];
    for (const site of sites) {
      events.push({ id: `${site.id}-created`, text: `Website "${site.name}" was created`, at: site.created_at });
      if (new Date(site.updated_at).getTime() - new Date(site.created_at).getTime() > 60_000) {
        events.push({ id: `${site.id}-edited`, text: `Website "${site.name}" was edited`, at: site.updated_at });
      }
      if (site.published_at) events.push({ id: `${site.id}-published`, text: `Website "${site.name}" was published`, at: site.published_at });
    }
    return events.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()).slice(0, 6);
  }, [sites]);

  const checklist: Array<{ label: string; done: boolean; soon?: boolean }> = [
    { label: "Create your first website", done: sites.length > 0 },
    { label: "Edit your website content and design", done: edited },
    { label: "Publish your website", done: publishedCount > 0, soon: true },
    { label: "Connect your own domain", done: false, soon: true },
  ];
  const doneCount = checklist.filter((item) => item.done).length;

  const wrapper = "mx-auto w-full max-w-[1400px] px-4 py-6 lg:px-8 lg:py-8";

  if (loading) {
    return (
      <div className={`${wrapper} space-y-4`}>
        <div className="h-10 w-64 animate-pulse rounded-xl bg-white/10" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl bg-white/10" />
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-white/10" />
          ))}
        </div>
      </div>
    );
  }

  const siteItems = (list: Site[]) => (
    <div className={view === "grid" ? "grid gap-5 sm:grid-cols-2 xl:grid-cols-3" : "space-y-3"}>
      {list.map((site) => (
        <SiteItem
          key={site.id}
          site={site}
          templateName={templateName(site)}
          view={view}
          menuOpen={menuSiteId === site.id}
          onMenu={(open) => setMenuSiteId(open ? site.id : null)}
          onCopy={handleCopy}
        />
      ))}
    </div>
  );

  const emptyState = (
    <div className="rounded-2xl border border-dashed border-gray-700 bg-[#12121a] p-12 text-center">
      <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-300">
        <Globe size={26} />
      </span>
      <h3 className="mb-2 text-xl font-bold">You have no websites yet</h3>
      <p className="mx-auto mb-6 max-w-sm text-sm text-gray-400">Pick a template and your first website will be ready in a minute. You can change everything later.</p>
      <button type="button" onClick={() => openCreate()} className="rounded-xl bg-linear-to-r from-purple-600 to-blue-600 px-8 py-3 font-semibold">
        Create Website
      </button>
    </div>
  );

  const primaryButton = "flex items-center gap-2 rounded-xl bg-linear-to-r from-purple-600 to-blue-600 px-5 py-2.5 text-sm font-semibold";

  const toolbar = (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative min-w-[220px] flex-1">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or subdomain"
          className="w-full rounded-xl border border-white/8 bg-[#12121a] py-2.5 pl-11 pr-4 text-sm outline-none focus:border-purple-500"
        />
      </div>
      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as StatusFilter)} className="rounded-xl border border-white/8 bg-[#12121a] px-4 py-2.5 text-sm outline-none">
        <option value="all">All statuses</option>
        <option value="draft">Draft</option>
        <option value="published">Published</option>
        <option value="suspended">Suspended</option>
      </select>
      <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="rounded-xl border border-white/8 bg-[#12121a] px-4 py-2.5 text-sm outline-none">
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
        <option value="name">Name (A-Z)</option>
      </select>
      <div className="flex rounded-xl border border-white/8 bg-[#12121a] p-1">
        {(
          [
            { key: "grid", label: "Grid view", Icon: LayoutGrid },
            { key: "list", label: "List view", Icon: List },
          ] as Array<{ key: ViewMode; label: string; Icon: LucideIcon }>
        ).map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            aria-label={label}
            title={label}
            onClick={() => changeView(key)}
            className={`rounded-lg p-2 ${view === key ? "bg-white/12 text-white" : "text-gray-500 hover:text-white"}`}
          >
            <Icon size={16} />
          </button>
        ))}
      </div>
    </div>
  );

  const aiLabel = aiUsed === null ? "-" : String(aiUsed);
  const aiHint = aiLimit === null ? "Daily AI messages" : `of ${aiLimit} messages today`;
  const aiPercent = aiUsed !== null && aiLimit ? Math.min(100, Math.round((aiUsed / aiLimit) * 100)) : 0;

  const quickActions: Array<{ label: string; text: string; icon: LucideIcon; onClick?: () => void; href?: string; soon?: boolean }> = [
    { label: "Create Website", text: "Start from a template", icon: Plus, onClick: () => openCreate() },
    latestSite
      ? { label: "AI Website Designer", text: "Open the AI assistant in the editor", icon: Sparkles, href: `/dashboard/sites/${latestSite.id}?panel=ai` }
      : { label: "AI Website Designer", text: "Create a website first", icon: Sparkles, onClick: () => openCreate() },
    { label: "Browse Templates", text: "See every starting point", icon: LayoutTemplate, onClick: () => goTo("templates") },
    { label: "Manage Domains", text: "Use your own address", icon: Globe, onClick: () => goTo("domains") },
    { label: "Upload Media", text: "Upload from the editor's image picker", icon: ImageIcon, soon: true },
    { label: "Explore Tools", text: "More tools are on the way", icon: Wrench, soon: true },
  ];

  return (
    <div className={wrapper}>
      {error && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <span>{error}</span>
          <button type="button" onClick={() => { setLoading(true); load(); }} className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-xs hover:bg-white/20">
            <RefreshCw size={13} /> Try again
          </button>
        </div>
      )}

      {tab === "overview" && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Welcome back{email ? `, ${email.split("@")[0]}` : ""}</h1>
              <p className="mt-1 text-sm text-gray-400">Build, improve and manage your websites from one place.</p>
            </div>
            <div className="flex items-center gap-3">
              {latestSite && (
                <Link href={`/dashboard/sites/${latestSite.id}?panel=ai`} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold hover:bg-white/10">
                  <Sparkles size={16} className="text-purple-300" /> AI Designer
                </Link>
              )}
              <button type="button" onClick={() => openCreate()} className={primaryButton}>
                <Plus size={16} /> Create New Website
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Globe} label="Total websites" value={String(sites.length)} hint={`${publishedCount} published · ${draftCount} draft`} />
            <div className={`${card} p-5`}>
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300">
                  <Zap size={18} />
                </span>
              </div>
              <p className="mt-4 text-sm text-gray-400">AI messages today</p>
              <p className="mt-0.5 text-3xl font-bold tracking-tight">{aiLabel}</p>
              <p className="mt-1 text-xs text-gray-500">{aiHint}</p>
              {aiLimit ? (
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-linear-to-r from-purple-500 to-blue-500" style={{ width: `${aiPercent}%` }} />
                </div>
              ) : null}
            </div>
            <StatCard icon={Check} label="Published websites" value={String(publishedCount)} hint="Publishing is coming soon" />
            <StatCard icon={BarChart3} label="Visitors and conversions" value="-" hint="Analytics will appear here" soon />
          </div>

          <section>
            <h2 className="mb-3 text-lg font-bold">Quick actions</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {quickActions.map(({ label, text, icon: Icon, onClick, href, soon }) => {
                const inner = (
                  <>
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${soon ? "bg-white/5 text-gray-600" : "bg-purple-500/15 text-purple-300"}`}>
                      <Icon size={18} />
                    </span>
                    <span className="min-w-0 text-left">
                      <span className="flex items-center gap-2 text-sm font-semibold">
                        {label}
                        {soon && <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-medium text-gray-500">Soon</span>}
                      </span>
                      <span className="block truncate text-xs text-gray-500">{text}</span>
                    </span>
                  </>
                );
                const className = `${card} flex items-center gap-3 p-4 transition-colors`;
                if (soon) return <div key={label} aria-disabled="true" className={`${className} cursor-not-allowed opacity-70`}>{inner}</div>;
                if (href) return <Link key={label} href={href} className={`${className} hover:border-purple-500/40`}>{inner}</Link>;
                return (
                  <button key={label} type="button" onClick={onClick} className={`${className} hover:border-purple-500/40`}>
                    {inner}
                  </button>
                );
              })}
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-bold">Your websites</h2>
                {sites.length > 3 && (
                  <button type="button" onClick={() => goTo("sites")} className="text-sm text-purple-400 hover:underline">
                    View all ({sites.length})
                  </button>
                )}
              </div>
              {sites.length === 0 ? emptyState : siteItems(sites.slice(0, 3))}
            </section>

            <div className="space-y-6">
              <section className="rounded-2xl border border-purple-500/25 bg-linear-to-br from-purple-600/15 to-blue-600/10 p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/25 text-purple-200">
                    <Sparkles size={18} />
                  </span>
                  <h2 className="text-lg font-bold">Your AI Website Assistant</h2>
                </div>
                <p className="mt-3 text-sm text-gray-300">Let AI help you build, improve and manage your website.</p>
                <ul className="mt-3 space-y-1.5 text-sm text-gray-400">
                  <li className="flex items-center gap-2"><Check size={14} className="text-green-400" /> Build a full website and its pages</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-green-400" /> Improve design with professional looks</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-green-400" /> Write and improve your content</li>
                  <li className="flex items-center gap-2 text-gray-600"><Circle size={14} /> SEO content (coming soon)</li>
                </ul>
                {latestSite ? (
                  <Link href={`/dashboard/sites/${latestSite.id}?panel=ai`} className={`${primaryButton} mt-4 w-full justify-center`}>
                    <Sparkles size={16} /> Open AI assistant
                  </Link>
                ) : (
                  <button type="button" onClick={() => openCreate()} className={`${primaryButton} mt-4 w-full justify-center`}>
                    <Plus size={16} /> Create a website first
                  </button>
                )}
              </section>

              <section className={`${card} p-5`}>
                <div className="mb-1 flex items-center justify-between">
                  <h2 className="text-lg font-bold">Getting started</h2>
                  <span className="text-xs text-gray-500">{doneCount} of {checklist.length}</span>
                </div>
                <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-linear-to-r from-purple-500 to-blue-500 transition-all" style={{ width: `${(doneCount / checklist.length) * 100}%` }} />
                </div>
                <ul className="space-y-3">
                  {checklist.map((item) => (
                    <li key={item.label} className="flex items-start gap-3 text-sm">
                      {item.done ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-green-400" /> : <Circle size={18} className="mt-0.5 shrink-0 text-gray-600" />}
                      <span className={item.done ? "text-gray-500 line-through" : "text-gray-200"}>
                        {item.label}
                        {item.soon && !item.done ? <span className="text-xs text-gray-500"> (coming soon)</span> : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className={`${card} p-5`}>
                <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
                  <Activity size={16} className="text-purple-300" /> Recent activity
                </h2>
                {activity.length === 0 ? (
                  <p className="text-sm text-gray-500">Nothing yet. Create a website and your activity will show here.</p>
                ) : (
                  <ul className="space-y-3">
                    {activity.map((event) => (
                      <li key={event.id} className="flex items-start gap-3 text-sm">
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-purple-400" />
                        <span className="min-w-0">
                          <span className="block text-gray-300">{event.text}</span>
                          <span className="text-xs text-gray-500">{timeAgo(event.at)}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </div>
      )}

      {tab === "sites" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">My Websites</h1>
              <p className="mt-1 text-sm text-gray-400">{sites.length} website{sites.length === 1 ? "" : "s"}</p>
            </div>
            <button type="button" onClick={() => openCreate()} className={primaryButton}>
              <Plus size={16} /> New Website
            </button>
          </div>
          {sites.length > 0 && toolbar}
          {sites.length === 0 ? emptyState : filteredSites.length === 0 ? <p className="text-sm text-gray-500">No websites match your search.</p> : siteItems(filteredSites)}
        </div>
      )}

      {tab === "templates" && (
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Templates</h1>
            <p className="mt-1 text-sm text-gray-400">Choose a starting point. You can change everything later in the editor.</p>
          </div>
          {templates.length === 0 ? (
            <p className="text-sm text-gray-500">No templates are available yet.</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {templates.map((template) => (
                <div key={template.id} className={`${card} p-5`}>
                  <TemplatePreview template={template} />
                  <p className="mt-4 font-semibold">{template.name}</p>
                  {template.description && <p className="mt-1 text-sm text-gray-400">{template.description}</p>}
                  <button type="button" onClick={() => openCreate(template.id)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-5 py-3 font-semibold hover:bg-white/20">
                    <Check size={16} /> Use this template
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "ai" && (
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">AI Designer</h1>
            <p className="mt-1 text-sm text-gray-400">Choose a website. The AI assistant opens inside its editor, where it can build and improve it for you.</p>
          </div>
          {sites.length === 0 ? (
            emptyState
          ) : (
            <div className="space-y-3">
              {sites.map((site) => (
                <div key={site.id} className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{site.name}</p>
                    <p className="truncate text-sm text-gray-400">{site.subdomain}.maestrawebs.com · Updated {timeAgo(site.updated_at)}</p>
                  </div>
                  <Link href={`/dashboard/sites/${site.id}?panel=ai`} className={primaryButton}>
                    <Sparkles size={16} /> Open AI assistant
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "domains" && (
        <div className="space-y-6">
          <h1 className="text-3xl font-bold tracking-tight">Domains and hosting</h1>
          <ComingSoon title="Connect your own domain" text="Soon you will be able to use your own address, like www.yourbusiness.com, instead of a maestrawebs.com subdomain." />
        </div>
      )}

      {tab === "billing" && (
        <div className="space-y-6">
          <h1 className="text-3xl font-bold tracking-tight">Billing and plans</h1>
          <ComingSoon title="Plans and payments" text="Plans, invoices and payment methods will appear here before publishing is switched on." />
        </div>
      )}

      {tab === "settings" && (
        <div className="space-y-6">
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <div className={`${card} max-w-xl p-6`}>
            <p className="mb-1 text-sm text-gray-400">Account email</p>
            <p className="mb-6 break-all font-semibold">{email}</p>
            <button type="button" onClick={handleSignOut} className="flex items-center gap-2 rounded-xl bg-red-500/20 px-6 py-3 text-red-300 hover:bg-red-500/30">
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </div>
      )}

      {notice && <div className="fixed bottom-6 right-6 z-50 max-w-sm rounded-xl border border-white/10 bg-[#1a1a24] px-5 py-3 text-sm shadow-lg">{notice}</div>}

      {showCreate && <CreateSiteModal templates={templates} initialTemplateId={presetTemplateId} onClose={() => setShowCreate(false)} onCreate={handleCreate} />}
    </div>
  );
}