import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: adminRow } = await supabase
    .from("admins")
    .select("id")
    .eq("id", user.id)
    .single();

  if (!adminRow) {
    return NextResponse.json({ error: "Not an authorized admin" }, { status: 403 });
  }

  const adminClient = createAdminClient();

  const [{ data: contacts, error: e1 }, { data: careers, error: e2 }, { data: subs, error: e3 }] =
    await Promise.all([
      adminClient.from("contacts").select("*").order("created_at", { ascending: false }),
      adminClient.from("career_applications").select("*").order("created_at", { ascending: false }),
      adminClient.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }),
    ]);

  if (e1 || e2 || e3) {
    console.error("Submissions fetch error:", e1 || e2 || e3);
    return NextResponse.json({ error: "Failed to fetch submissions" }, { status: 500 });
  }

  return NextResponse.json({ contacts, careers, subs });
}