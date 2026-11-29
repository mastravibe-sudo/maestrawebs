const fs = require('fs');
const report = [];

// All-or-nothing per file: if one edit cannot be placed, the file is left untouched.
function patchFile(file, edits) {
  if (!fs.existsSync(file)) { report.push('MISSING FILE  ' + file); return; }
  let s = fs.readFileSync(file, 'utf8');
  const crlf = s.includes('\r\n');
  s = s.replace(/\r\n/g, '\n');
  let changed = false;
  for (const [a, b] of edits) {
    if (s.includes(b)) continue;
    if (!s.includes(a)) { report.push('SKIPPED       ' + file + '  (anchor not found: ' + a.slice(0, 60).replace(/\n/g, ' ') + ')'); return; }
    s = s.replace(a, () => b);
    changed = true;
  }
  if (changed) { fs.writeFileSync(file, crlf ? s.replace(/\n/g, '\r\n') : s); report.push('patched       ' + file); }
  else report.push('already ok    ' + file);
}
const L = (...x) => x.join('\n');

// ---------- sidebar: real links for the pages that exist ----------
patchFile('app/components/customer/dashboard/DashboardShell.tsx', [
  ['import { usePathname } from "next/navigation";', 'import { usePathname, useSearchParams } from "next/navigation";'],
  [L('  /** The item that is highlighted while the dashboard home is open. */', '  current?: boolean;'),
   L('  /** The ?tab= value this item stands for. It is highlighted while that tab is open. */', '  tab?: string;')],
  ['{ label: "Overview", icon: LayoutDashboard, href: "/dashboard", current: true },', '{ label: "Overview", icon: LayoutDashboard, href: "/dashboard", tab: "overview" },'],
  ['{ label: "My Websites", icon: Globe, href: "/dashboard" },', '{ label: "My Websites", icon: Globe, href: "/dashboard?tab=sites", tab: "sites" },'],
  ['{ label: "Create Website", icon: PlusCircle },', '{ label: "Create Website", icon: PlusCircle, href: "/dashboard?create=1" },'],
  ['{ label: "AI Designer", icon: Sparkles },', '{ label: "AI Designer", icon: Sparkles, href: "/dashboard?tab=ai", tab: "ai" },'],
  ['{ label: "Domains & Hosting", icon: Link2 },', '{ label: "Domains & Hosting", icon: Link2, href: "/dashboard?tab=domains", tab: "domains" },'],
  ['{ label: "Billing & Plans", icon: CreditCard },', '{ label: "Billing & Plans", icon: CreditCard, href: "/dashboard?tab=billing", tab: "billing" },'],
  ['{ label: "Settings", icon: Settings },', '{ label: "Settings", icon: Settings, href: "/dashboard?tab=settings", tab: "settings" },'],
  ['function NavList({ collapsed, pathname, onNavigate }: { collapsed: boolean; pathname: string; onNavigate: () => void }) {',
   'function NavList({ collapsed, pathname, currentTab, onNavigate }: { collapsed: boolean; pathname: string; currentTab: string; onNavigate: () => void }) {'],
  ['{group.items.map(({ label, icon: Icon, href, current }) => {', '{group.items.map(({ label, icon: Icon, href, tab }) => {'],
  ['const active = Boolean(current) && href === pathname;', 'const active = tab !== undefined && pathname === "/dashboard" && currentTab === tab;'],
  ['  const pathname = usePathname() as string;', L('  const pathname = usePathname() as string;', '  const searchParams = useSearchParams();', '  const currentTab = searchParams.get("tab") ?? "overview";')],
  ['<NavList collapsed={collapsed} pathname={pathname} onNavigate={() => setDrawerOpen(false)} />', '<NavList collapsed={collapsed} pathname={pathname} currentTab={currentTab} onNavigate={() => setDrawerOpen(false)} />'],
]);

// ---------- editor: open straight on a panel (?panel=ai) ----------
patchFile('app/components/customer/SiteEditor.tsx', [
  ['  const ws = useWorkspace();',
   L('  const ws = useWorkspace();', '',
     '  // The dashboard can open the editor on a given panel, for example /dashboard/sites/<id>?panel=ai',
     '  useEffect(() => {',
     '    const wanted = new URLSearchParams(window.location.search).get("panel");',
     '    if (wanted === "ai" || wanted === "design" || wanted === "pages") setPanel(wanted);',
     '  }, []);')],
]);

// ---------- layout: build-safe (useSearchParams in the shell needs a Suspense boundary) ----------
patchFile('app/dashboard/layout.tsx', [
  ['import type { ReactNode } from "react";', 'import { Suspense, type ReactNode } from "react";'],
  [L('    <DashboardShell email={user?.email ?? null} planLabel={planLabel} signOut={signOut}>', '      {children}', '    </DashboardShell>'),
   L('    <Suspense fallback={null}>', '      <DashboardShell email={user?.email ?? null} planLabel={planLabel} signOut={signOut}>', '        {children}', '      </DashboardShell>', '    </Suspense>')],
]);

console.log(report.join('\n'));
console.log(report.some((r) => r.startsWith('SKIPPED') || r.startsWith('MISSING')) ? '\nSome files were NOT changed. Send the lines above.' : '\nDashboard patch applied.');