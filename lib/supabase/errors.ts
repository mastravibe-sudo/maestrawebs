// path: lib/supabase/errors.ts

const TRANSIENT_TEXT =
  /fetch failed|ConnectTimeout|ETIMEDOUT|ECONNRESET|ECONNREFUSED|ENOTFOUND|EAI_AGAIN|UND_ERR|socket hang up|network error|timed? ?out/i;

/**
 * True for temporary connection problems (timeouts, DNS, dropped connections, 429, 5xx).
 * These must be reported as "service unavailable", never as "please log in again".
 */
export function isTransientSupabaseError(error: unknown, depth = 0): boolean {
  if (!error || depth > 3) return false;
  if (typeof error === "string") return TRANSIENT_TEXT.test(error);
  if (typeof error !== "object") return false;

  const e = error as { name?: unknown; message?: unknown; code?: unknown; status?: unknown; cause?: unknown };
  if (e.name === "AuthRetryableFetchError") return true;
  if (typeof e.status === "number" && (e.status === 0 || e.status === 408 || e.status === 429 || e.status >= 500)) {
    return true;
  }

  const text = [e.name, e.message, e.code].filter((part): part is string => typeof part === "string").join(" ");
  if (TRANSIENT_TEXT.test(text)) return true;

  return isTransientSupabaseError(e.cause, depth + 1);
}