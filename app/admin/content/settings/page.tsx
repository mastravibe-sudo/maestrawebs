// path: app/admin/content/settings/page.tsx
import Link from "next/link";
import SiteSettingsForm from "@/app/components/admin/cms/SiteSettingsForm";

export default function AdminSiteSettingsPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-10">
      <div className="flex items-center gap-6 mb-8 text-sm">
        <Link href="/admin" className="text-gray-400 hover:text-white transition-colors">
          ← Dashboard
        </Link>
        <span className="text-gray-700">|</span>
        <Link href="/admin/content/settings" className="text-purple-400 font-medium">
          Site Settings
        </Link>
        <Link href="/admin/content/home" className="text-gray-400 hover:text-white transition-colors">
          Homepage Content
        </Link>
      </div>

      <h2 className="text-4xl font-bold mb-8">Site Settings</h2>
      <SiteSettingsForm />
    </div>
  );
}