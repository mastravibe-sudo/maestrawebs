// path: app/components/admin/SubmissionDetailModal.tsx
"use client";

import type { Submission } from "@/types/submissions";

interface SubmissionDetailModalProps {
  item: Submission;
  onClose: () => void;
}

export default function SubmissionDetailModal({ item, onClose }: SubmissionDetailModalProps) {
  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1a1a1a] w-full max-w-2xl rounded-3xl p-10 border border-purple-500/30">
        <h3 className="text-3xl font-bold mb-8">Submission Details</h3>

        <div className="space-y-6 text-lg">
          <div>
            <strong className="text-gray-400">Name:</strong>
            <br />
            {item.name}
          </div>

          <div>
            <strong className="text-gray-400">Email:</strong>
            <br />
            {item.email}
          </div>

          {item.subject ? (
            <div>
              <strong className="text-gray-400">Subject:</strong>
              <br />
              {item.subject}
            </div>
          ) : null}

          {item.message ? (
            <div>
              <strong className="text-gray-400">Message:</strong>
              <br />
              {item.message}
            </div>
          ) : null}

          {item.resumeUrl ? (
            <div>
              <strong className="text-gray-400">Resume:</strong>
              <br />
              <a href={item.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-500 underline">
                Download Resume
              </a>
            </div>
          ) : null}

          <div>
            <strong className="text-gray-400">Date:</strong>
            <br />
            {item.date}
          </div>
        </div>

        <div className="flex gap-4 mt-10">
          <button onClick={onClose} className="flex-1 py-4 bg-gray-800 hover:bg-gray-700 rounded-2xl transition-all font-semibold">
            Close
          </button>
          <a href={`mailto:${item.email}?subject=Re: ${item.subject || "Your Submission"}`} className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-2xl text-center font-semibold transition-all">
            Reply via Email
          </a>
        </div>
      </div>
    </div>
  );
}