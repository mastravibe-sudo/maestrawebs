// path: app/components/customer/ImagePicker.tsx
"use client";

import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { ImagePlus, X } from "lucide-react";
import { compressImage } from "@/lib/utils/image-compress";

interface LibraryImage {
  url: string;
  size: number;
  modified: string;
}

interface ImagePickerProps {
  siteId: string;
  initialFile?: File | null;
  onSelect: (url: string) => void;
  onClose: () => void;
}

type Tab = "upload" | "library";

const ASPECTS: Array<{ key: string; label: string }> = [
  { key: "original", label: "Original" },
  { key: "1:1", label: "Square" },
  { key: "4:3", label: "4:3" },
  { key: "16:9", label: "16:9" },
];

const MAX_SOURCE_BYTES = 15 * 1024 * 1024;

function formatKb(bytes: number): string {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function ImagePicker({ siteId, initialFile = null, onSelect, onClose }: ImagePickerProps) {
  const [tab, setTab] = useState<Tab>("upload");
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pixels, setPixels] = useState<Area | null>(null);
  const [aspectKey, setAspectKey] = useState("original");
  const [naturalRatio, setNaturalRatio] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [library, setLibrary] = useState<LibraryImage[] | null>(null);
  const [dragging, setDragging] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<string | null>(null);
  const startedRef = useRef(false);

  const begin = useCallback((file: File) => {
    setError("");
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > MAX_SOURCE_BYTES) {
      setError("This image is too large (maximum 15 MB).");
      return;
    }
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const url = URL.createObjectURL(file);
    urlRef.current = url;
    setSourceUrl(url);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setPixels(null);
    setAspectKey("original");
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

  useEffect(() => {
    if (tab !== "library" || library !== null) return;
    let cancelled = false;

    fetch(`/api/customer/media?siteId=${encodeURIComponent(siteId)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Could not load images.");
        return data.images as LibraryImage[];
      })
      .then((images) => {
        if (!cancelled) setLibrary(images);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load images.");
          setLibrary([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [tab, library, siteId]);

  const upload = async (useCrop: boolean) => {
    if (!sourceUrl) return;
    setBusy(true);
    setError("");
    try {
      const blob = await compressImage(sourceUrl, useCrop && pixels ? pixels : undefined);
      const form = new FormData();
      form.append("siteId", siteId);
      form.append("file", new File([blob], "image", { type: blob.type }));

      const res = await fetch("/api/customer/media", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed.");

      onSelect(data.url as string);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
      setBusy(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) begin(file);
  };

  const aspect =
    aspectKey === "original" ? naturalRatio : aspectKey === "1:1" ? 1 : aspectKey === "4:3" ? 4 / 3 : 16 / 9;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-[#141414] border border-gray-800 rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Choose an image</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-2 rounded-lg hover:bg-white/10">
            <X size={20} />
          </button>
        </div>

        <div className="flex gap-2 mb-5">
          {(["upload", "library"] as Tab[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-5 py-2 rounded-xl text-sm ${tab === key ? "bg-white/15" : "bg-white/5 text-gray-400 hover:text-white"}`}
            >
              {key === "upload" ? "Upload" : "My images"}
            </button>
          ))}
        </div>

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        {tab === "upload" && !sourceUrl && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`cursor-pointer rounded-2xl border-2 border-dashed py-16 text-center transition-all ${
              dragging ? "border-purple-500 bg-purple-500/10" : "border-gray-700 hover:border-gray-500"
            }`}
          >
            <ImagePlus size={36} className="mx-auto text-gray-400 mb-3" />
            <p className="font-semibold">Drag and drop an image here</p>
            <p className="text-sm text-gray-500 mt-1">or click to choose from your device</p>
            <p className="text-xs text-gray-600 mt-3">It will be resized and compressed to about 100 KB automatically.</p>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) begin(file);
                e.target.value = "";
              }}
            />
          </div>
        )}

        {tab === "upload" && sourceUrl && (
          <div className="space-y-4">
            <div className="relative h-80 bg-black rounded-xl overflow-hidden">
              <Cropper
                image={sourceUrl}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, areaPixels) => setPixels(areaPixels)}
                onMediaLoaded={(media) => setNaturalRatio(media.naturalWidth / media.naturalHeight)}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {ASPECTS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setAspectKey(item.key)}
                  className={`px-4 py-2 rounded-lg text-sm ${aspectKey === item.key ? "bg-purple-600" : "bg-white/10 hover:bg-white/20"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-3 text-sm text-gray-400">
              Zoom
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="flex-1"
              />
            </label>

            <p className="text-xs text-gray-500">Drag the image to move it. The image is compressed before upload.</p>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setSourceUrl(null)}
                disabled={busy}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-50"
              >
                Choose another
              </button>
              <button
                type="button"
                onClick={() => upload(false)}
                disabled={busy}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-50"
              >
                Use without crop
              </button>
              <button
                type="button"
                onClick={() => upload(true)}
                disabled={busy}
                className="px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-blue-600 disabled:opacity-50"
              >
                {busy ? "Uploading..." : "Crop and upload"}
              </button>
            </div>
          </div>
        )}

        {tab === "library" && (
          <div>
            {library === null && <p className="text-sm text-gray-500">Loading your images...</p>}
            {library !== null && library.length === 0 && (
              <p className="text-sm text-gray-500">No images yet. Upload your first image from the Upload tab.</p>
            )}
            {library !== null && library.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {library.map((image) => (
                  <button
                    key={image.url}
                    type="button"
                    onClick={() => {
                      onSelect(image.url);
                      onClose();
                    }}
                    className="relative rounded-xl overflow-hidden border border-gray-800 hover:border-purple-500"
                  >
                    <img src={image.url} alt="" className="w-full aspect-square object-cover" />
                    <span className="absolute bottom-1 right-1 text-[10px] bg-black/70 px-2 py-0.5 rounded-full">
                      {formatKb(image.size)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}