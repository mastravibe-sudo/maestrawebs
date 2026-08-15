// path: app/components/AdminDashboard.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { fetchAllSubmissions, markSubmissionAsRead, deleteSubmission } from "@/lib/services/submissions.service";
import type { Submission, SubmissionType } from "@/types/submissions";
import AdminSidebar from "@/app/components/admin/AdminSidebar";
import SubmissionsTable from "@/app/components/admin/SubmissionsTable";
import SubmissionDetailModal from "@/app/components/admin/SubmissionDetailModal";

export default function AdminDashboard() {
  const router = useRouter();
  const supabase = createClient();

  const [activeTab, setActiveTab] = useState<SubmissionType>("contact");
  const [data, setData] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState<Submission | null>(null);

  const loadSubmissions = useCallback(async () => {
    setLoading(true);
    try {
      const submissions = await fetchAllSubmissions(supabase);
      setData(submissions);
    } catch (err) {
      console.error("Failed to load submissions:", err);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  const filteredData = data
    .filter((item) => item.type === activeTab)
    .filter(
      (item) =>
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.email.toLowerCase().includes(search.toLowerCase())
    );

  const handleMarkAsRead = async (item: Submission) => {
    setData((prev) => prev.map((d) => (d.id === item.id ? { ...d, status: "read" } : d)));
    try {
      await markSubmissionAsRead(supabase, item.type, item.id);
    } catch (err) {
      console.error("Failed to mark as read:", err);
      loadSubmissions();
    }
  };

  const handleDelete = async (item: Submission) => {
    if (!confirm("Delete this submission?")) return;
    setData((prev) => prev.filter((d) => d.id !== item.id));
    try {
      await deleteSubmission(supabase, item.type, item.id);
    } catch (err) {
      console.error("Failed to delete submission:", err);
      loadSubmissions();
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  const exportCSV = () => {
    const headers = ["Name", "Email", "Subject", "Date", "Status"];
    const csvContent = [
      headers.join(","),
      ...filteredData.map(
        (item) => `"${item.name}","${item.email}","${item.subject || ""}","${item.date}","${item.status}"`
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeTab}-submissions-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex">
      <AdminSidebar activeTab={activeTab} onTabChange={setActiveTab} onLogout={handleLogout} />

      <div className="flex-1 ml-72 p-10">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-4xl font-bold capitalize mb-1">{activeTab} Management</h2>
            <p className="text-gray-400">
              Total Submissions: <span className="text-purple-400 font-semibold">{filteredData.length}</span>
            </p>
          </div>

          <button
            onClick={exportCSV}
            className="flex items-center gap-3 bg-white/10 hover:bg-white/20 px-8 py-3.5 rounded-2xl transition-all font-medium"
          >
            📤 Export CSV
          </button>
        </div>

        <input
          type="text"
          placeholder="Search by name or email..."
          className="w-full bg-[#1a1a1a] border border-gray-700 rounded-2xl px-6 py-4 mb-8 focus:border-purple-500 outline-none text-lg"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <SubmissionsTable
          items={filteredData}
          loading={loading}
          onView={setSelectedItem}
          onMarkRead={handleMarkAsRead}
          onDelete={handleDelete}
        />
      </div>

      {selectedItem && <SubmissionDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />}
    </div>
  );
}