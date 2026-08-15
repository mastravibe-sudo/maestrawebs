// path: lib/services/cms.service.ts
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type { SiteSettings, PageSection, PageKey } from "@/types/cms";

type TypedClient = SupabaseClient<Database>;

export async function getSiteSettings(client: TypedClient): Promise<SiteSettings> {
  const { data, error } = await client.from("site_settings").select("*").limit(1).single();
  if (error) throw new Error(error.message);
  return data as SiteSettings;
}

export async function updateSiteSettings(
  client: TypedClient,
  id: string,
  updates: Partial<Omit<SiteSettings, "id" | "updated_at">>
): Promise<SiteSettings> {
  const { data, error } = await client
    .from("site_settings")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as SiteSettings;
}

export async function getPageSections(client: TypedClient, page: PageKey): Promise<PageSection[]> {
  const { data, error } = await client
    .from("page_sections")
    .select("*")
    .eq("page", page)
    .order("sort_order", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as PageSection[];
}

export async function upsertPageSection(
  client: TypedClient,
  section: {
    id?: string;
    page: PageKey;
    section_key: string;
    content: Record<string, unknown>;
    sort_order: number;
    is_active: boolean;
  }
): Promise<PageSection> {
  const { data, error } = await client
    .from("page_sections")
    .upsert(section, { onConflict: "page,section_key" })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as PageSection;
}

export async function deletePageSection(client: TypedClient, id: string): Promise<void> {
  const { error } = await client.from("page_sections").delete().eq("id", id);
  if (error) throw new Error(error.message);
}