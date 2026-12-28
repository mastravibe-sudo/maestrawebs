// path: app/dashboard/layout.tsx
import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isTransientSupabaseError } from "@/lib/supabase/errors";
import { getUserPlan } from "@/lib/ai/plan";
import { PLANS } from "@/lib/services/plans";
import DashboardShell from "@/app/components/customer/dashboard/DashboardShell";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  // A connection problem is not a logout: keep the page and let it handle its own errors.
  if (!user && !(error && isTransientSupabaseError(error))) redirect("/auth/login");

  let planLabel: string | null = null;
  if (user) {
    try {
      planLabel = PLANS[await getUserPlan(supabase, user.id)].label;
    } catch {
      planLabel = null;
    }
  }

  async function signOut() {
    "use server";
    const client = await createClient();
    await client.auth.signOut();
    redirect("/auth/login");
  }

  return (
    <Suspense fallback={null}>
      <DashboardShell email={user?.email ?? null} planLabel={planLabel} signOut={signOut}>
        {children}
      </DashboardShell>
    </Suspense>
  );
}