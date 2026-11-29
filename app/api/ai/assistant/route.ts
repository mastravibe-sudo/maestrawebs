// path: app/api/ai/assistant/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isTransientSupabaseError } from "@/lib/supabase/errors";
import { AiError, aiChat, type AiMessage } from "@/lib/ai/provider";
import { pickTierWithContext } from "@/lib/ai/tier";
import { buildGuideBlock } from "@/lib/ai/blueprints";
import { logAiRequest } from "@/lib/ai/usage-log";
import { buildSystemPrompt } from "@/lib/ai/prompt";
import { getUserPlan } from "@/lib/ai/plan";
import { describeParseFailure, parseModelJson } from "@/lib/ai/parse-model-json";
import { describeRejected, honestReply } from "@/lib/ai/honest-reply";
import { PLANS, type PlanKey } from "@/lib/services/plans";
import { parseStateSummary, sanitizeActions, type AiAction } from "@/lib/services/ai-actions";

type ConsumeRpc = (
  fn: "consume_ai_message",
  args: { p_limit: number }
) => Promise<{ data: number | null; error: { message: string } | null }>;

/** A whole-website answer can take a while. Needed on hosts that limit function time (Vercel). */
export const maxDuration = 60;

const MAX_BODY_CHARS = 120_000;
const MAX_MESSAGE_CHARS = 1000;
const MAX_HISTORY = 8;

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/** A connection problem on our side or Supabase's side. Never a login problem. */
function unavailable() {
  return fail("The service is temporarily unavailable. Please try again in a moment.", 503);
}

/** Short text for logs. Never includes tokens or keys. */
function safeMessage(error: unknown): string {
  if (error instanceof Error) return `${error.name}: ${error.message}`.slice(0, 200);
  if (typeof error === "object" && error !== null && "message" in error) {
    return String((error as { message: unknown }).message).slice(0, 200);
  }
  return String(error).slice(0, 200);
}

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > MAX_BODY_CHARS) return fail("Request too large.", 413);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return fail("Invalid request.", 400);
  }
  if (typeof body !== "object" || body === null) return fail("Invalid request.", 400);
  const input = body as Record<string, unknown>;

  const siteId = typeof input.siteId === "string" ? input.siteId : "";
  const message = typeof input.message === "string" ? input.message.trim() : "";
  const summary = parseStateSummary(input.state);
  const selectedId = typeof input.selectedId === "string" ? input.selectedId : null;

  if (!siteId || !message || !summary) return fail("Invalid request.", 400);
  if (message.length > MAX_MESSAGE_CHARS) return fail(`Messages can be up to ${MAX_MESSAGE_CHARS} characters.`, 400);

  const supabase = await createClient();

  // 1. Who is calling? A network failure here is NOT a logged-out user.
  let user: { id: string } | null = null;
  let authError: unknown = null;
  try {
    const result = await supabase.auth.getUser();
    user = result.data.user;
    authError = result.error;
  } catch (err) {
    authError = err;
  }
  if (!user) {
    if (authError && isTransientSupabaseError(authError)) {
      console.error("Supabase auth check failed temporarily:", safeMessage(authError));
      return unavailable();
    }
    return fail("Please log in again.", 401);
  }

  // 2. Does the site belong to this user?
  const { data: site, error: siteError } = await supabase
    .from("sites")
    .select("id")
    .eq("id", siteId)
    .eq("owner_id", user.id)
    .maybeSingle();
  if (siteError) {
    console.error("Site lookup failed:", safeMessage(siteError));
    return isTransientSupabaseError(siteError) ? unavailable() : fail("Could not load your site. Please try again.", 500);
  }
  if (!site) return fail("Site not found.", 404);

  // 3. Which plan? A failed lookup must never silently downgrade a paid customer.
  let plan: PlanKey;
  try {
    plan = await getUserPlan(supabase, user.id);
  } catch (err) {
    console.error("Plan lookup failed:", safeMessage(err));
    return isTransientSupabaseError(err) ? unavailable() : fail("Could not check your plan. Please try again.", 500);
  }
  const config = PLANS[plan];

  // 4. Count this message. Always before the AI call, never skipped, never retried automatically
  //    (a retry could consume a second message).
  let used: number | null = null;
  let usageError: unknown = null;
  try {
    const result = await (supabase.rpc.bind(supabase) as unknown as ConsumeRpc)("consume_ai_message", {
      p_limit: config.aiDailyLimit,
    });
    used = result.data;
    usageError = result.error;
  } catch (err) {
    usageError = err;
  }
  if (usageError) {
    console.error("consume_ai_message failed:", safeMessage(usageError));
    return isTransientSupabaseError(usageError)
      ? unavailable()
      : fail("AI usage could not be checked. Please try again.", 500);
  }
  if (typeof used !== "number") {
    console.error("consume_ai_message returned no number");
    return fail("AI usage could not be checked. Please try again.", 500);
  }
  if (used < 0) {
    return NextResponse.json(
      {
        error: `You have used all ${config.aiDailyLimit} AI messages for today on the ${config.label} plan. The limit resets tomorrow.`,
        plan,
        limit: config.aiDailyLimit,
        used: config.aiDailyLimit,
      },
      { status: 429 }
    );
  }

  const history: AiMessage[] = [];
  if (Array.isArray(input.history)) {
    for (const item of input.history.slice(-MAX_HISTORY)) {
      if (typeof item !== "object" || item === null) continue;
      const { role, content } = item as Record<string, unknown>;
      if ((role === "user" || role === "assistant") && typeof content === "string") {
        history.push({ role, content: content.slice(0, 1500) });
      }
    }
  }

  let raw: string;
  const { tier, isBuild } = pickTierWithContext(message, history);
  const customerTexts = [...history.filter((item) => item.role === "user").map((item) => item.content), message];
  const systemPrompt =
    buildSystemPrompt({ plan, summary, selectedId }) + (isBuild ? `\n\n${buildGuideBlock(customerTexts)}` : "");
  const startedAt = Date.now();
  try {
    const result = await aiChat(
      [{ role: "system", content: systemPrompt }, ...history, { role: "user", content: message }],
      {
        json: true,
        temperature: 0.5,
        // A whole website (home page plus other pages) is a long answer. Too small a limit cuts it off.
        maxTokens: isBuild ? 6000 : tier === "smart" ? 3072 : 1536,
        timeoutMs: isBuild ? 60000 : undefined,
        tier,
      }
    );
    raw = result.text;
    await logAiRequest(supabase, { userId: user.id, siteId, tier, durationMs: Date.now() - startedAt, usage: result.usage });
  } catch (err) {
    console.error("AI error:", safeMessage(err));
    await logAiRequest(supabase, { userId: user.id, siteId, tier, durationMs: Date.now() - startedAt, error: err });
    if (err instanceof AiError && err.status === 429) {
      return fail("The AI is busy right now. Please try again in a moment.", 503);
    }
    return fail("The AI could not respond. Please try again.", 502);
  }

  const parseResult = parseModelJson(raw);
  const parsed = parseResult.ok ? parseResult.value : null;

  let reply = typeof parsed?.reply === "string" ? parsed.reply.trim().slice(0, 1500) : "";
  let actions: AiAction[] = parsed
    ? sanitizeActions(parsed.actions, {
        pages: summary.pages,
        sections: summary.sections.map((section) => ({
          id: section.id,
          type: section.type,
          blocks: section.blocks.map((block) => ({ id: block.id, type: block.type })),
        })),
      })
    : [];

  if (!config.aiCanReplaceSite) {
    actions = actions.filter((action) => action.type !== "replace_sections");
  }

  if (!reply) {
    reply = !parsed
      ? describeParseFailure(parseResult)
      : actions.length > 0
        ? "Here are the changes I suggest."
        : "I could not work out a change for that. Could you say it a different way?";
  }

  const rejected = describeRejected(parsed ? parsed.actions : undefined, actions, config.aiCanReplaceSite);
  reply = honestReply({ reply, actions, rejected, userMessage: message });

  return NextResponse.json({ reply, actions, plan, limit: config.aiDailyLimit, used });
}