// path: app/components/customer/FieldInput.tsx
"use client";

import { useState } from "react";
import type { EditorField } from "@/lib/services/site-sections";
import { useSiteId } from "@/app/components/customer/SiteIdContext";
import ImagePicker from "@/app/components/customer/ImagePicker";
import VideoPicker from "@/app/components/customer/VideoPicker";

interface FieldInputProps {
  field: EditorField;
  value: string;
  onChange: (value: string) => void;
}

const CONTROL_CLASS =
  "w-full bg-[#111111] p-3 rounded-xl border border-gray-700 focus:border-purple-500 outline-none";

function MediaField({ field, value, onChange }: FieldInputProps) {
  const siteId = useSiteId();
  const isVideo = field.kind === "video";
  const [open, setOpen] = useState(false);
  const [dropFile, setDropFile] = useState<File | null>(null);
  const [over, setOver] = useState(false);

  const openPicker = (file: File | null = null) => {
    setDropFile(file);
    setOpen(true);
  };

  return (
    <div>
      <span className="text-sm text-gray-400 block mb-1">{field.label}</span>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const file = e.dataTransfer.files?.[0];
          if (!file) return;
          const matches = isVideo ? file.type.startsWith("video/") : file.type.startsWith("image/");
          if (matches) openPicker(file);
        }}
        className={`rounded-xl border-2 border-dashed p-3 transition-all ${
          over ? "border-purple-500 bg-purple-500/10" : "border-gray-700"
        }`}
      >
        {value ? (
          isVideo ? (
            <video src={value} muted loop autoPlay playsInline className="h-28 w-full object-cover rounded-lg border border-gray-700" />
          ) : (
            <img src={value} alt="" className="h-28 w-full object-cover rounded-lg border border-gray-700" />
          )
        ) : (
          <p className="text-xs text-gray-500 text-center py-5">
            Drag {isVideo ? "a video" : "an image"} here, or use the button below
          </p>
        )}
        <div className="flex gap-2 mt-3">
          <button
            type="button"
            disabled={!siteId}
            onClick={() => openPicker()}
            className="px-4 py-2 rounded-lg text-sm bg-white/10 hover:bg-white/20 disabled:opacity-50"
          >
            {value ? (isVideo ? "Change video" : "Change image") : isVideo ? "Upload video" : "Upload image"}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="px-4 py-2 rounded-lg text-sm bg-red-500/20 text-red-300 hover:bg-red-500/30"
            >
              Remove
            </button>
          )}
        </div>
      </div>
      {field.hint && <span className="text-xs text-gray-500 block mt-1">{field.hint}</span>}

      {open && siteId && isVideo && (
        <VideoPicker siteId={siteId} initialFile={dropFile} onSelect={onChange} onClose={() => setOpen(false)} />
      )}
      {open && siteId && !isVideo && (
        <ImagePicker siteId={siteId} initialFile={dropFile} onSelect={onChange} onClose={() => setOpen(false)} />
      )}
    </div>
  );
}

export default function FieldInput({ field, value, onChange }: FieldInputProps) {
  if (field.kind === "image" || field.kind === "video") {
    return <MediaField field={field} value={value} onChange={onChange} />;
  }

  return (
    <label className="block">
      <span className="text-sm text-gray-400 block mb-1">{field.label}</span>

      {field.kind === "textarea" && (
        <textarea rows={3} className={CONTROL_CLASS} value={value} onChange={(e) => onChange(e.target.value)} />
      )}

      {field.kind === "select" && (
        <select
          className={CONTROL_CLASS}
          value={value || field.options?.[0] || ""}
          onChange={(e) => onChange(e.target.value)}
        >
          {(field.options ?? []).map((option) => (
            <option key={option} value={option}>
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </option>
          ))}
        </select>
      )}

      {field.kind === "text" && (
        <input type="text" className={CONTROL_CLASS} value={value} onChange={(e) => onChange(e.target.value)} />
      )}

      {field.hint && <span className="text-xs text-gray-500 block mt-1">{field.hint}</span>}
    </label>
  );
}