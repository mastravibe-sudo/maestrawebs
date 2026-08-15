// path: app/admin/content/home/page.tsx
import Link from "next/link";
import PageSectionsManager from "@/app/components/admin/cms/PageSectionsManager";

export default function AdminHomeContentPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-10">
      <div className="flex items-center gap-6 mb-8 text-sm">
        <Link href="/admin" className="text-gray-400 hover:text-white transition-colors">
          ← Dashboard
        </Link>
        <span className="text-gray-700">|</span>
        <Link href="/admin/content/settings" className="text-gray-400 hover:text-white transition-colors">
          Site Settings
        </Link>
        <Link href="/admin/content/home" className="text-purple-400 font-medium">
          Homepage Content
        </Link>
      </div>

      <PageSectionsManager page="home" />
    </div>
  );
}