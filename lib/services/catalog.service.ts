// path: lib/services/catalog.service.ts
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type { Service, Project } from "@/types/cms";

type TypedClient = SupabaseClient<Database>;

// ---------- SERVICES ----------

export async function getAllServices(client: TypedClient): Promise<Service[]> {
  const { data, error } = await client.from("services").select("*").order("sort_order", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as Service[];
}

export async function upsertService(
  client: TypedClient,
  service: {
    id?: string;
    title: string;
    slug: string;
    short_description: string | null;
    icon_url: string | null;
    content: Record<string, unknown>;
    sort_order: number;
    is_active: boolean;
  }
): Promise<Service> {
  const { data, error } = await client.from("services").upsert(service).select("*").single();
  if (error) throw new Error(error.message);
  return data as Service;
}

export async function deleteService(client: TypedClient, id: string): Promise<void> {
  const { error } = await client.from("services").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ---------- PROJECTS ----------

export async function getAllProjects(client: TypedClient): Promise<Project[]> {
  const { data, error } = await client.from("projects").select("*").order("sort_order", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as Project[];
}

export async function upsertProject(
  client: TypedClient,
  project: {
    id?: string;
    title: string;
    slug: string;
    category: string | null;
    cover_image_url: string | null;
    short_description: string | null;
    content: Record<string, unknown>;
    sort_order: number;
    is_active: boolean;
  }
): Promise<Project> {
  const { data, error } = await client.from("projects").upsert(project).select("*").single();
  if (error) throw new Error(error.message);
  return data as Project;
}

export async function deleteProject(client: TypedClient, id: string): Promise<void> {
  const { error } = await client.from("projects").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ---------- SHARED HELPER ----------

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}