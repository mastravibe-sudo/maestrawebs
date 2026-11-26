// path: lib/ai/plan.ts
import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizePlan, type PlanKey } from "@/lib/services/plans";

/**
 * Reads the customer's plan from profiles.plan. Any error or missing value means "free".
 * If your plan is stored somewhere else, change only this function.
 */
export async function getUserPlan(supabase: SupabaseClient, userId: string): Promise<PlanKey> {
  const { data, error } = await supabase.from("profiles").select("plan").eq("id", userId).maybeSingle();
  if (error || !data) return "free";
  return normalizePlan((data as { plan?: unknown }).plan);
}