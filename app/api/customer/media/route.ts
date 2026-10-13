// path: app/api/customer/media/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { listSiteImages, putSiteImage, putSiteVideo } from "@/lib/r2/customer";

const IMAGE_TYPES: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
};
const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
};
const MAX_IMAGE_BYTES = 250 * 1024;
const MAX_VIDEO_BYTES = Math.floor(1.1 * 1024 * 1024);
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function ownsSite(siteId: string): Promise<boolean> {
  if (!UUID_PATTERN.test(siteId)) return false;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await supabase
    .from("sites")
    .select("id")
    .eq("id", siteId)
    .eq("owner_id", user.id)
    .maybeSingle();

  return Boolean(data);
}

export async function GET(request: Request) {
  const siteId = new URL(request.url).searchParams.get("siteId") ?? "";

  if (!(await ownsSite(siteId))) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }

  try {
    const images = await listSiteImages(siteId);
    return NextResponse.json({ images });
  } catch {
    return NextResponse.json({ error: "Could not load images." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }

  const siteId = String(form.get("siteId") ?? "");
  const file = form.get("file");

  if (!(await ownsSite(siteId))) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file received." }, { status: 400 });
  }

  const type = file.type.split(";")[0];
  const imageExt = IMAGE_TYPES[type];
  const videoExt = VIDEO_TYPES[type];

  if (!imageExt && !videoExt) {
    return NextResponse.json(
      { error: "Only WebP, JPEG, PNG images and MP4 or WebM videos are allowed." },
      { status: 400 }
    );
  }

  if (imageExt && file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Image is still too large after compression." }, { status: 413 });
  }
  if (videoExt && file.size > MAX_VIDEO_BYTES) {
    return NextResponse.json({ error: "Video is too large. The maximum is 1 MB." }, { status: 413 });
  }

  try {
    const body = Buffer.from(await file.arrayBuffer());
    const url = imageExt
      ? await putSiteImage(siteId, body, type, imageExt)
      : await putSiteVideo(siteId, body, type, videoExt);
    return NextResponse.json({ url });
  } catch {
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
}