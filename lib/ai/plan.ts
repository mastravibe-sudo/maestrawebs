// path: lib/ai/plan.ts
import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizePlan, type PlanKey } from "@/lib/services/plans";

/**
 * Reads the customer's plan from profiles.plan. A missing row means "free". A query error is thrown,
 * so a connection problem can never silently downgrade a paid customer.
 * If your plan is stored somewhere else, change only this function.
 */
export async function getUserPlan(supabase: SupabaseClient, userId: string): Promise<PlanKey> {
  const { data, error } = await supabase.from("profiles").select("plan").eq("id", userId).maybeSingle();
  if (error) throw error;
  if (!data) return "free";
  return normalizePlan((data as { plan?: unknown }).plan);
}