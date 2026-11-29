// path: app/dashboard/page.tsx
import { Suspense } from "react";
import CustomerDashboard from "@/app/components/customer/CustomerDashboard";
import { createClient } from "@/lib/supabase/server";
import { getUserPlan } from "@/lib/ai/plan";
import { PLANS } from "@/lib/services/plans";

interface UsageClient {
  from: (table: "ai_usage") => {
    select: (columns: string) => {
      eq: (column: string, value: string) => {
        eq: (column: string, value: string) => {
          maybeSingle: () => PromiseLike<{ data: { message_count: number } | null; error: unknown }>;
        };
      };
    };
  };
}

export default async function DashboardPage() {
  let aiUsed: number | null = null;
  let aiLimit: number | null = null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      aiLimit = PLANS[await getUserPlan(supabase, user.id)].aiDailyLimit;
      const today = new Date().toISOString().slice(0, 10);
      const { data, error } = await (supabase as unknown as UsageClient)
        .from("ai_usage")
        .select("message_count")
        .eq("user_id", user.id)
        .eq("day", today)
        .maybeSingle();
      if (!error) aiUsed = data?.message_count ?? 0;
    }
  } catch {
    // The dashboard works without these numbers; they just show as unknown.
  }

  return (
    <Suspense fallback={null}>
      <CustomerDashboard aiUsed={aiUsed} aiLimit={aiLimit} />
    </Suspense>
  );
}