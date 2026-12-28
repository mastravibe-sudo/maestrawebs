// path: lib/supabase/server.ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

/** Server Components cannot write cookies; that is expected and safe when the proxy refreshes the session. */
function isReadOnlyCookiesError(error: unknown): boolean {
  return error instanceof Error && /cookies can only be modified|read-only/i.test(error.message);
}

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch (error) {
            if (!isReadOnlyCookiesError(error)) {
              console.error("Supabase could not refresh the session cookies:", error);
            }            // setAll called from a Server Component — safe to ignore
            // as long as middleware is refreshing sessions.
          }
        },
      },
    }
  );
}