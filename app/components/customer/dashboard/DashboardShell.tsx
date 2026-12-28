// path: app/components/customer/dashboard/DashboardShell.tsx
"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  BarChart3,
  Blocks,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  FolderOpen,
  Gauge,
  Globe,
  History,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  LifeBuoy,
  Link2,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  PenSquare,
  Palette,
  PlusCircle,
  Plug,
  Search,
  Settings,
  ShoppingCart,
  Sparkles,
  Store,
  UsersRound,
  Users,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  label: string;
  icon: LucideIcon;
  /** Only items with a real page have an href. The others are shown as "Soon". */
  href?: string;
  /** The ?tab= value this item stands for. It is highlighted while that tab is open. */
  tab?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV: NavGroup[] = [
  {
    title: "Main",
    items: [
      { label: "Overview", icon: LayoutDashboard, href: "/dashboard", tab: "overview" },
      { label: "My Websites", icon: Globe, href: "/dashboard?tab=sites", tab: "sites" },
      { label: "Create Website", icon: PlusCircle, href: "/dashboard?create=1" },
      { label: "AI Designer", icon: Sparkles, href: "/dashboard?tab=ai", tab: "ai" },
    ],
  },
  {
    title: "Website tools",
    items: [
      { label: "Pages", icon: FileText },
      { label: "Sections", icon: Layers },
      { label: "Design Studio", icon: Palette },
      { label: "Media Library", icon: ImageIcon },
      { label: "Content & Blog", icon: PenSquare },
      { label: "Components", icon: Blocks },
      { label: "Assets", icon: FolderOpen },
      { label: "Version History", icon: History },
    ],
  },
  {
    title: "Growth & business",
    items: [
      { label: "SEO & AEO", icon: Search },
      { label: "Analytics", icon: BarChart3 },
      { label: "CRM & Leads", icon: Users },
      { label: "Bookings", icon: CalendarCheck },
      { label: "Ecommerce", icon: ShoppingCart },
      { label: "Email Marketing", icon: Mail },
      { label: "Campaigns", icon: Megaphone },
      { label: "Automation", icon: Workflow },
    ],
  },
  {
    title: "Management",
    items: [
      { label: "Domains & Hosting", icon: Link2, href: "/dashboard?tab=domains", tab: "domains" },
      { label: "Clients & Team", icon: UsersRound },
      { label: "Integrations", icon: Plug },
      { label: "App Marketplace", icon: Store },
      { label: "Billing & Plans", icon: CreditCard, href: "/dashboard?tab=billing", tab: "billing" },
      { label: "Usage & Limits", icon: Gauge },
      { label: "Settings", icon: Settings, href: "/dashboard?tab=settings", tab: "settings" },
      { label: "Help & Support", icon: LifeBuoy, href: "/contact" },
    ],
  },
];

const COLLAPSE_KEY = "maestra.dashboard.sidebar.collapsed";

interface DashboardShellProps {
  email: string | null;
  planLabel: string | null;
  signOut: () => Promise<void>;
  children: ReactNode;
}

function NavList({ collapsed, pathname, currentTab, onNavigate }: { collapsed: boolean; pathname: string; currentTab: string; onNavigate: () => void }) {
  return (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Dashboard">
      {NAV.map((group) => (
        <div key={group.title}>
          {!collapsed && <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">{group.title}</p>}
          <ul className="space-y-0.5">
            {group.items.map(({ label, icon: Icon, href, tab }) => {
              const active = tab !== undefined && pathname === "/dashboard" && currentTab === tab;
              const base = `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${collapsed ? "justify-center px-0" : ""}`;
              if (!href) {
                return (
                  <li key={label}>
                    <span title={`${label} (coming soon)`} aria-disabled="true" className={`${base} cursor-not-allowed text-gray-600`}>
                      <Icon size={17} className="shrink-0" />
                      {!collapsed && (
                        <>
                          <span className="flex-1 truncate">{label}</span>
                          <span className="rounded-full bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">Soon</span>
                        </>
                      )}
                    </span>
                  </li>
                );
              }
              return (
                <li key={label}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    title={collapsed ? label : undefined}
                    className={`${base} ${active ? "bg-purple-500/15 text-white" : "text-gray-300 hover:bg-white/5 hover:text-white"}`}
                  >
                    <Icon size={17} className={`shrink-0 ${active ? "text-purple-400" : ""}`} />
                    {!collapsed && <span className="truncate">{label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export default function DashboardShell({ email, planLabel, signOut, children }: DashboardShellProps) {
  const pathname = usePathname() as string;
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") ?? "overview";
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      // storage can be blocked
    }
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  const toggleCollapsed = () => {
    setCollapsed((current) => {
      try {
        window.localStorage.setItem(COLLAPSE_KEY, current ? "0" : "1");
      } catch {
        // ignore
      }
      return !current;
    });
  };

  // The website editor needs the whole screen, so it gets no dashboard chrome.
  if (pathname.startsWith("/dashboard/sites/")) return <>{children}</>;

  const initial = (email ?? "?").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#0a0a10] text-white">
      {drawerOpen && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setDrawerOpen(false)} aria-hidden="true" />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/5 bg-[#0d0d14] transition-all duration-200 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        } w-64 lg:translate-x-0 ${collapsed ? "lg:w-[72px]" : "lg:w-64"}`}
      >
        <div className={`flex h-16 shrink-0 items-center border-b border-white/5 ${collapsed ? "justify-center" : "justify-between px-5"}`}>
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-purple-600 to-blue-600 text-sm font-bold">M</span>
            {!collapsed && <span className="text-base font-semibold tracking-tight">Maestra Webs</span>}
          </Link>
          <button type="button" aria-label="Close menu" onClick={() => setDrawerOpen(false)} className="rounded-md p-1.5 text-gray-400 hover:bg-white/10 lg:hidden">
            <X size={18} />
          </button>
        </div>

        <NavList collapsed={collapsed} pathname={pathname} currentTab={currentTab} onNavigate={() => setDrawerOpen(false)} />

        <div className="hidden border-t border-white/5 p-3 lg:block">
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs text-gray-400 hover:bg-white/5 hover:text-white"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {!collapsed && "Collapse"}
          </button>
        </div>
      </aside>

      <div className={`transition-all duration-200 ${collapsed ? "lg:pl-[72px]" : "lg:pl-64"}`}>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/5 bg-[#0a0a10]/90 px-4 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Open menu" onClick={() => setDrawerOpen(true)} className="rounded-md p-2 text-gray-300 hover:bg-white/10 lg:hidden">
              <Menu size={20} />
            </button>
            <p className="text-sm font-medium text-gray-300">Dashboard</p>
          </div>

          <div className="flex items-center gap-3">
            {planLabel && (
              <span className="hidden items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-medium text-purple-200 sm:flex">
                <Sparkles size={12} />
                {planLabel} plan
              </span>
            )}
            <Link href="/contact" aria-label="Help and support" title="Help and support" className="rounded-md p-2 text-gray-400 hover:bg-white/10 hover:text-white">
              <LifeBuoy size={18} />
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-br from-purple-600 to-blue-600 text-sm font-semibold"
              >
                {initial}
              </button>
              {menuOpen && (
                <div role="menu" className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border border-white/10 bg-[#13131c] shadow-2xl">
                  <div className="border-b border-white/5 px-4 py-3">
                    <p className="text-xs text-gray-500">Signed in as</p>
                    <p className="truncate text-sm font-medium">{email ?? "Unknown"}</p>
                  </div>
                  <form action={signOut}>
                    <button type="submit" role="menuitem" className="flex w-full items-center gap-2 px-4 py-3 text-sm text-gray-300 hover:bg-white/5 hover:text-white">
                      <LogOut size={16} />
                      Sign out
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </header>

        <main>{children}</main>
      </div>
    </div>
  );
}