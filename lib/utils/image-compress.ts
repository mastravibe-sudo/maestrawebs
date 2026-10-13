// path: lib/utils/image-compress.ts

export interface CropPixels {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const TARGET_BYTES = 100 * 1024;
const MAX_SIDE = 1600;
const QUALITIES = [0.85, 0.75, 0.65, 0.55, 0.45, 0.35];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read this image."));
    img.src = src;
  });
}

function encode(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function compressImage(src: string, crop?: CropPixels): Promise<Blob> {
  const img = await loadImage(src);
  const region = crop ?? { x: 0, y: 0, width: img.naturalWidth, height: img.naturalHeight };
  let scale = Math.min(1, MAX_SIDE / Math.max(region.width, region.height));

  const probe = document.createElement("canvas");
  probe.width = 2;
  probe.height = 2;
  const probeBlob = await encode(probe, "image/webp", 0.8);
  const type = probeBlob?.type === "image/webp" ? "image/webp" : "image/jpeg";

  let smallest: Blob | null = null;

  for (let round = 0; round < 6; round++) {
    const width = Math.max(1, Math.round(region.width * scale));
    const height = Math.max(1, Math.round(region.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Your browser cannot process images.");

    if (type === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(img, region.x, region.y, region.width, region.height, 0, 0, width, height);

    for (const quality of QUALITIES) {
      const blob = await encode(canvas, type, quality);
      if (!blob) continue;
      if (!smallest || blob.size < smallest.size) smallest = blob;
      if (blob.size <= TARGET_BYTES) return blob;
    }

    scale *= 0.8;
  }

  if (!smallest) throw new Error("Could not compress this image.");
  return smallest;
}