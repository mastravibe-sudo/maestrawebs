// path: lib/ai/usage-log.ts
import "server-only";
import { AiError, type AiTier, type AiUsage } from "@/lib/ai/provider";

interface LogClient {
  from: (table: "ai_request_log") => {
    insert: (row: Record<string, unknown>) => PromiseLike<{ error: { message: string } | null }>;
  };
}

interface LogEntry {
  userId: string;
  siteId: string;
  tier: AiTier;
  durationMs: number;
  usage?: AiUsage | null;
  error?: unknown;
}

/** Never throws. A logging problem must not break an AI answer. */
export async function logAiRequest(supabase: unknown, entry: LogEntry): Promise<void> {
  try {
    const failed = entry.error !== undefined;
    const aiError = entry.error instanceof AiError ? entry.error : null;
    const client = supabase as LogClient;
    const { error } = await client.from("ai_request_log").insert({
      user_id: entry.userId,
      site_id: entry.siteId,
      provider: entry.usage?.provider ?? aiError?.provider ?? "none",
      model: entry.usage?.model ?? aiError?.model ?? null,
      tier: entry.tier,
      prompt_tokens: entry.usage?.promptTokens ?? null,
      completion_tokens: entry.usage?.completionTokens ?? null,
      neurons: entry.usage?.neurons ?? null,
      success: !failed,
      error_status: aiError?.status ?? null,
      duration_ms: entry.durationMs,
    });
    if (error) console.error("ai_request_log insert failed:", error.message);
  } catch (err) {
    console.error("ai_request_log insert failed:", err);
  }
}