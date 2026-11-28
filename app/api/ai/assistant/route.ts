// path: app/api/ai/assistant/route.ts
type ConsumeRpc = (fn: "consume_ai_message", args: { p_limit: number }) => Promise<{ data: number | null; error: { message: string } | null }>;
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { AiError, aiChat, pickTier, type AiMessage } from "@/lib/ai/provider";
import { logAiRequest } from "@/lib/ai/usage-log";
import { buildSystemPrompt } from "@/lib/ai/prompt";
import { getUserPlan } from "@/lib/ai/plan";
import { PLANS } from "@/lib/services/plans";
import { parseStateSummary, sanitizeActions, type AiAction } from "@/lib/services/ai-actions";

const MAX_BODY_CHARS = 120_000;
const MAX_MESSAGE_CHARS = 1000;
const MAX_HISTORY = 8;

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function parseModelJson(raw: string): Record<string, unknown> | null {
  const attempt = (text: string): Record<string, unknown> | null => {
    try {
      const value: unknown = JSON.parse(text);
      return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  };

  const direct = attempt(raw);
  if (direct) return direct;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  return start >= 0 && end > start ? attempt(raw.slice(start, end + 1)) : null;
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
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return fail("Please log in again.", 401);

  const { data: site } = await supabase
    .from("sites")
    .select("id")
    .eq("id", siteId)
    .eq("owner_id", user.id)
    .maybeSingle();
  if (!site) return fail("Site not found.", 404);

  const plan = await getUserPlan(supabase, user.id);
  const config = PLANS[plan];

  const { data: used, error: usageError } = await (supabase.rpc.bind(supabase) as unknown as ConsumeRpc)("consume_ai_message", {
    p_limit: config.aiDailyLimit,
  });
  if (usageError || typeof used !== "number") {
    console.error("consume_ai_message failed:", usageError);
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
  const tier = pickTier(message);
  const startedAt = Date.now();
  try {
    const result = await aiChat(
      [
        { role: "system", content: buildSystemPrompt({ plan, summary, selectedId }) },
        ...history,
        { role: "user", content: message },
      ],
      { json: true, temperature: 0.5, maxTokens: tier === "smart" ? 3072 : 1536, tier }
    );
    raw = result.text;
    await logAiRequest(supabase, { userId: user.id, siteId, tier, durationMs: Date.now() - startedAt, usage: result.usage });
  } catch (err) {
    console.error("AI error:", err);
    await logAiRequest(supabase, { userId: user.id, siteId, tier, durationMs: Date.now() - startedAt, error: err });
    if (err instanceof AiError && err.status === 429) {
      return fail("The AI is busy right now. Please try again in a moment.", 503);
    }
    return fail("The AI could not respond. Please try again.", 502);
  }

  const parsed = parseModelJson(raw);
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

  if (!config.aiCanReplaceSite && actions.some((action) => action.type === "replace_sections")) {
    actions = actions.filter((action) => action.type !== "replace_sections");
    reply = `${reply} Replacing the whole page is not available on your plan.`.trim();
  }

  if (!reply) {
    reply = !parsed
      ? "I could not understand the AI response. Please try again."
      : actions.length > 0
        ? "Here are the changes I suggest."
        : "I could not work out a change for that. Could you say it a different way?";
  }

  const proposed = parsed && Array.isArray(parsed.actions) ? parsed.actions.length : 0;
  const skipped = Math.max(0, proposed - actions.length);
  if (skipped > 0 && actions.length === 0) {
    reply = `${reply}\n\n(None of the suggested changes were valid, so nothing was changed.)`;
  } else if (skipped > 0) {
    reply = `${reply}\n\n(${skipped} suggested change${skipped === 1 ? " was" : "s were"} not valid and skipped.)`;
  }

  return NextResponse.json({ reply, actions, plan, limit: config.aiDailyLimit, used });
}