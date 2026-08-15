import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const message = formData.get("message") as string;
    const position = formData.get("position") as string | null;
    const file = formData.get("file") as File | null;

    if (!name || !email) {
      return NextResponse.json({ error: "Name and email are required" }, { status: 400 });
    }

    const supabase = createAdminClient();
    let resumePath: string | null = null;

    if (file && file.size > 0) {
      const fileExt = file.name.split(".").pop();
      const filePath = `${Date.now()}-${name.replace(/\s+/g, "-")}.${fileExt}`;
      const arrayBuffer = await file.arrayBuffer();

      const { error: uploadError } = await supabase.storage
        .from("resumes")
        .upload(filePath, arrayBuffer, { contentType: file.type });

      if (uploadError) {
        console.error("Resume upload error:", uploadError);
        return NextResponse.json({ error: "Resume upload failed" }, { status: 500 });
      }

      resumePath = filePath;
    }

    const { error: insertError } = await supabase.from("career_applications").insert({
      name,
      email,
      position: position || null,
      message: message || null,
      resume_url: resumePath,
    });

    if (insertError) {
      console.error("Career insert error:", insertError);
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Careers route error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}