// path: lib/services/sites.service.ts
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type { Site, SiteContent, SiteTheme, Template } from "@/types/sites";

type Client = SupabaseClient<Database>;

export const SUBDOMAIN_PATTERN = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/;

export function normalizeSubdomain(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .replace(/^-+/, "")
    .slice(0, 30);
}

export async function fetchActiveTemplates(supabase: Client): Promise<Template[]> {
  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as Template[];
}

export async function fetchMySites(supabase: Client): Promise<Site[]> {
  const { data, error } = await supabase
    .from("sites")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Site[];
}

export async function fetchSiteById(supabase: Client, siteId: string): Promise<Site | null> {
  const { data, error } = await supabase
    .from("sites")
    .select("*")
    .eq("id", siteId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as Site | null) ?? null;
}

interface CreateSiteInput {
  ownerId: string;
  template: Template;
  name: string;
  subdomain: string;
}

export async function createSiteFromTemplate(
  supabase: Client,
  input: CreateSiteInput
): Promise<Site> {
  const subdomain = normalizeSubdomain(input.subdomain);

  if (!SUBDOMAIN_PATTERN.test(subdomain)) {
    throw new Error("Subdomain must be 3-30 characters: letters, numbers and hyphens only.");
  }

  const { data, error } = await supabase
    .from("sites")
    .insert({
      owner_id: input.ownerId,
      template_id: input.template.id,
      name: input.name.trim(),
      subdomain,
      theme: input.template.default_theme,
      draft_content: input.template.default_content,
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") throw new Error("This subdomain is already taken.");
    if (error.code === "23514") throw new Error("This subdomain is not allowed. Try another one.");
    throw new Error(error.message);
  }

  return data as Site;
}

interface DraftUpdate {
  name: string;
  theme: SiteTheme;
  draft_content: SiteContent;
}

export async function updateSiteDraft(
  supabase: Client,
  siteId: string,
  update: DraftUpdate
): Promise<void> {
  const { data, error } = await supabase
    .from("sites")
    .update(update)
    .eq("id", siteId)
    .select("id");

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error("Could not save. You may not have access to this site.");
  }
}