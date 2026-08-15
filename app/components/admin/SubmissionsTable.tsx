// path: app/components/admin/SubmissionsTable.tsx
"use client";

import type { Submission } from "@/types/submissions";

interface SubmissionsTableProps {
  items: Submission[];
  loading: boolean;
  onView: (item: Submission) => void;
  onMarkRead: (item: Submission) => void;
  onDelete: (item: Submission) => void;
}

export default function SubmissionsTable({
  items,
  loading,
  onView,
  onMarkRead,
  onDelete,
}: SubmissionsTableProps) {
  return (
    <div className="bg-[#1a1a1a] rounded-3xl overflow-hidden border border-gray-800">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-800">
            <th className="text-left p-6 font-semibold">Name</th>
            <th className="text-left p-6 font-semibold">Email</th>
            <th className="text-left p-6 font-semibold">Date</th>
            <th className="text-left p-6 font-semibold">Status</th>
            <th className="text-right p-6 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={5} className="p-20 text-center text-gray-500">
                Loading...
              </td>
            </tr>
          ) : items.length > 0 ? (
            items.map((item) => (
              <tr key={item.id} className="border-b border-gray-800 hover:bg-gray-900/70 transition-colors">
                <td className="p-6 font-medium">{item.name}</td>
                <td className="p-6 text-purple-400">{item.email}</td>
                <td className="p-6 text-gray-400">{item.date}</td>
                <td className="p-6">
                  <span
                    className={`inline-block px-5 py-1 rounded-full text-sm font-medium ${
                      item.status === "new" ? "bg-emerald-500/20 text-emerald-400" : "bg-gray-500/20 text-gray-400"
                    }`}
                  >
                    {item.status.toUpperCase()}
                  </span>
                </td>
                <td className="p-6 text-right space-x-4">
                  <button onClick={() => onView(item)} className="text-blue-400 hover:text-blue-500 font-medium">
                    View
                  </button>
                  <button onClick={() => onMarkRead(item)} className="text-amber-400 hover:text-amber-500 font-medium">
                    Mark Read
                  </button>
                  <button onClick={() => onDelete(item)} className="text-red-400 hover:text-red-500 font-medium">
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} className="p-20 text-center text-gray-500">
                No submissions found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}