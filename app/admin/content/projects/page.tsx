// path: app/admin/content/projects/page.tsx
import Link from "next/link";
import ProjectsManager from "@/app/components/admin/cms/ProjectsManager";

export default function AdminProjectsPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-10">
      <div className="flex items-center gap-6 mb-8 text-sm flex-wrap">
        <Link href="/admin" className="text-gray-400 hover:text-white transition-colors">
          ← Dashboard
        </Link>
        <span className="text-gray-700">|</span>
        <Link href="/admin/content/settings" className="text-gray-400 hover:text-white transition-colors">
          Site Settings
        </Link>
        <Link href="/admin/content/home" className="text-gray-400 hover:text-white transition-colors">
          Homepage Content
        </Link>
        <Link href="/admin/content/services" className="text-gray-400 hover:text-white transition-colors">
          Services
        </Link>
        <Link href="/admin/content/projects" className="text-purple-400 font-medium">
          Projects
        </Link>
      </div>

      <ProjectsManager />
    </div>
  );
}