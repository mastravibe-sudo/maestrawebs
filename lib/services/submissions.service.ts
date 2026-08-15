import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type { Submission, SubmissionType } from "@/types/submissions";

type TypedClient = SupabaseClient<Database>;
type TableName = "contacts" | "career_applications" | "newsletter_subscribers";

const TABLE_BY_TYPE: Record<SubmissionType, TableName> = {
  contact: "contacts",
  career: "career_applications",
  subscriber: "newsletter_subscribers",
};

export function tableForType(type: SubmissionType): TableName {
  return TABLE_BY_TYPE[type];
}

export async function fetchAllSubmissions(client: TypedClient): Promise<Submission[]> {
  const [{ data: contacts, error: e1 }, { data: careers, error: e2 }, { data: subs, error: e3 }] =
    await Promise.all([
      client.from("contacts").select("*").order("created_at", { ascending: false }),
      client.from("career_applications").select("*").order("created_at", { ascending: false }),
      client.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }),
    ]);

  if (e1 || e2 || e3) {
    throw new Error(e1?.message || e2?.message || e3?.message || "Failed to fetch submissions");
  }

  const submissions: Submission[] = [
    ...(contacts ?? []).map((c) => ({
      id: c.id,
      name: c.full_name,
      email: c.email,
      subject: c.subject ?? undefined,
      message: c.message,
      date: c.created_at.slice(0, 10),
      status: c.status,
      type: "contact" as const,
    })),
    ...(careers ?? []).map((c) => ({
      id: c.id,
      name: c.name,
      email: c.email,
      subject: c.position ?? undefined,
      message: c.message ?? "",
      resumeUrl: c.resume_url ?? undefined,
      date: c.created_at.slice(0, 10),
      status: c.status,
      type: "career" as const,
    })),
    ...(subs ?? []).map((s) => ({
      id: s.id,
      name: s.email.split("@")[0],
      email: s.email,
      message: "",
      date: s.created_at.slice(0, 10),
      status: s.status,
      type: "subscriber" as const,
    })),
  ];

  return submissions;
}

export async function markSubmissionAsRead(client: TypedClient, type: SubmissionType, id: string) {
  const { error } = await client.from(tableForType(type)).update({ status: "read" }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteSubmission(client: TypedClient, type: SubmissionType, id: string) {
  const { error } = await client.from(tableForType(type)).delete().eq("id", id);
  if (error) throw new Error(error.message);
}