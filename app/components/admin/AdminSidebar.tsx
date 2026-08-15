// path: app/components/admin/AdminSidebar.tsx
"use client";

import Link from "next/link";
import type { SubmissionType } from "@/types/submissions";

const TABS: { label: string; key: SubmissionType }[] = [
  { label: "📩 Contact Messages", key: "contact" },
  { label: "💼 Career Applications", key: "career" },
  { label: "📧 Newsletter Subscribers", key: "subscriber" },
];

const CONTENT_LINKS = [
  { label: "⚙️ Site Settings", href: "/admin/content/settings" },
  { label: "🏠 Homepage Content", href: "/admin/content/home" },
  { label: "🛠️ Services", href: "/admin/content/services" },
  { label: "📁 Projects", href: "/admin/content/projects" },
];

interface AdminSidebarProps {
  activeTab: SubmissionType;
  onTabChange: (tab: SubmissionType) => void;
  onLogout: () => void;
}

export default function AdminSidebar({ activeTab, onTabChange, onLogout }: AdminSidebarProps) {
  return (
    <div className="w-72 bg-[#111] border-r border-gray-800 p-6 fixed h-screen overflow-y-auto flex flex-col">
      <div className="flex items-center gap-3 mb-12">
        <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center text-2xl font-bold">
          M
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Maestra Admin</h1>
          <p className="text-xs text-gray-500 -mt-1">Vibe of Excellence</p>
        </div>
      </div>

      <nav className="space-y-2">
        <p className="text-xs uppercase text-gray-600 font-semibold px-6 mb-1">Submissions</p>
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => onTabChange(tab.key)}
            className={`w-full text-left px-6 py-4 rounded-2xl transition-all flex items-center gap-3 text-lg ${
              activeTab === tab.key
                ? "bg-purple-600 text-white shadow-lg shadow-purple-500/30"
                : "hover:bg-gray-900 text-gray-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <nav className="space-y-2 mt-8 flex-1">
        <p className="text-xs uppercase text-gray-600 font-semibold px-6 mb-1">Content</p>
        {CONTENT_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="w-full text-left px-6 py-4 rounded-2xl transition-all flex items-center gap-3 text-lg hover:bg-gray-900 text-gray-300"
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <button
        onClick={onLogout}
        className="w-full text-left px-6 py-4 rounded-2xl text-gray-400 hover:bg-gray-900 hover:text-red-400 transition-all"
      >
        🚪 Logout
      </button>
    </div>
  );
}