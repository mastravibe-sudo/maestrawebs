// path: app/components/customer/VideoPicker.tsx
"use client";

import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import { Film, X } from "lucide-react";
import { VIDEO_MAX_SECONDS, compressVideo, type VideoProgress } from "@/lib/utils/video-compress";

interface VideoPickerProps {
  siteId: string;
  initialFile?: File | null;
  onSelect: (url: string) => void;
  onClose: () => void;
}

type Phase = "choose" | "processing" | "ready";

interface Result {
  blob: Blob;
  url: string;
  originalSize: number;
  seconds: number;
  trimmed: boolean;
}

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function VideoPicker({ siteId, initialFile = null, onSelect, onClose }: VideoPickerProps) {
  const [phase, setPhase] = useState<Phase>("choose");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<VideoProgress>({ seconds: 0, total: 0, attempt: 1 });
  const [result, setResult] = useState<Result | null>(null);
  const [uploading, setUploading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<string | null>(null);
  const startedRef = useRef(false);

  const begin = useCallback(async (file: File) => {
    setError("");
    if (!file.type.startsWith("video/")) {
      setError("Please choose a video file.");
      return;
    }
    setPhase("processing");
    setProgress({ seconds: 0, total: 0, attempt: 1 });

    try {
      const out = await compressVideo(file, (p) => setProgress(p));
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(out.blob);
      urlRef.current = url;
      setResult({ blob: out.blob, url, originalSize: file.size, seconds: out.seconds, trimmed: out.trimmed });
      setPhase("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process this video.");
      setPhase("choose");
    }
  }, []);

  useEffect(() => {
    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  useEffect(() => {
    if (initialFile && !startedRef.current) {
      startedRef.current = true;
      begin(initialFile);
    }
  }, [initialFile, begin]);

  const upload = async () => {
    if (!result) return;
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("siteId", siteId);
      form.append("file", new File([result.blob], "video", { type: result.blob.type }));

      const res = await fetch("/api/customer/media", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed.");

      onSelect(data.url as string);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
      setUploading(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) begin(file);
  };

  const percent = progress.total > 0 ? Math.min(100, Math.round((progress.seconds / progress.total) * 100)) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-[#141414] border border-gray-800 rounded-3xl w-full max-w-xl max-h-[92vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Choose a video</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-2 rounded-lg hover:bg-white/10">
            <X size={20} />
          </button>
        </div>

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        {phase === "choose" && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`cursor-pointer rounded-2xl border-2 border-dashed py-14 text-center transition-all ${
              dragging ? "border-purple-500 bg-purple-500/10" : "border-gray-700 hover:border-gray-500"
            }`}
          >
            <Film size={36} className="mx-auto text-gray-400 mb-3" />
            <p className="font-semibold">Drag and drop a video here</p>
            <p className="text-sm text-gray-500 mt-1">or click to choose from your device</p>
            <p className="text-xs text-gray-600 mt-3 px-6">
              Videos are trimmed to {VIDEO_MAX_SECONDS} seconds, compressed under 1 MB and made silent automatically.
            </p>
            <input
              ref={inputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) begin(file);
                e.target.value = "";
              }}
            />
          </div>
        )}

        {phase === "processing" && (
          <div className="py-10 text-center">
            <p className="font-semibold mb-1">Optimizing your video...</p>
            <p className="text-sm text-gray-500 mb-5">
              Please keep this tab open and visible.
              {progress.attempt > 1 ? ` Making it smaller (try ${progress.attempt} of 3).` : ""}
            </p>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden max-w-sm mx-auto">
              <div className="h-full bg-linear-to-r from-purple-600 to-blue-600 transition-all" style={{ width: `${percent}%` }} />
            </div>
            <p className="text-xs text-gray-500 mt-2">{percent}%</p>
          </div>
        )}

        {phase === "ready" && result && (
          <div className="space-y-4">
            <video src={result.url} controls muted loop playsInline className="w-full rounded-xl bg-black max-h-72" />
            <p className="text-sm text-gray-400">
              {formatSize(result.originalSize)} &rarr; <span className="text-green-400">{formatSize(result.blob.size)}</span>,{" "}
              {Math.round(result.seconds)} seconds
              {result.trimmed ? ` (trimmed to the first ${VIDEO_MAX_SECONDS} seconds)` : ""}
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={uploading}
                onClick={() => {
                  setResult(null);
                  setPhase("choose");
                }}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-50"
              >
                Choose another
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={upload}
                className="px-6 py-3 rounded-xl font-semibold bg-linear-to-r from-purple-600 to-blue-600 disabled:opacity-50"
              >
                {uploading ? "Uploading..." : "Use this video"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}