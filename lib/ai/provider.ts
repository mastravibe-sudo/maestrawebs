// path: lib/ai/provider.ts
import "server-only";
import { GroqError, groqChatDetailed } from "@/lib/ai/groq";

export type AiProviderName = "cloudflare" | "groq";
export type AiTier = "fast" | "smart";

export interface AiMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AiOptions {
  json?: boolean;
  temperature?: number;
  maxTokens?: number;
  tier?: AiTier;
  timeoutMs?: number;
}

export interface AiUsage {
  provider: AiProviderName;
  model: string;
  promptTokens: number | null;
  completionTokens: number | null;
  /** Only set when the provider reports it. Never estimated. */
  neurons: number | null;
}

export interface AiResult {
  text: string;
  usage: AiUsage;
}

export class AiError extends Error {
  status: number;
  provider: AiProviderName | null;
  model: string | null;
  /** True only for temporary technical failures (timeout, network, 429, 5xx). */
  retryable: boolean;

  constructor(message: string, status: number, provider: AiProviderName | null = null, model: string | null = null) {
    super(message);
    this.name = "AiError";
    this.status = status;
    this.provider = provider;
    this.model = model;
    this.retryable = status === 429 || status >= 500;
  }
}

const DEFAULT_CF_FAST = "@cf/meta/llama-3.1-8b-fast-v2";
const DEFAULT_CF_SMART = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

const num = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);

function cloudflareConfigured(): boolean {
  return Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN);
}

function groqConfigured(): boolean {
  return Boolean(process.env.GROQ_API_KEY);
}

/**
 * AI_PROVIDER = "auto" (default): Cloudflare first, Groq only after a retryable Cloudflare failure.
 * AI_PROVIDER = "cloudflare": Cloudflare only.  AI_PROVIDER = "groq": Groq only.
 */
export function providerOrder(): AiProviderName[] {
  const setting = (process.env.AI_PROVIDER ?? "auto").toLowerCase();
  if (setting === "groq") return groqConfigured() ? ["groq"] : [];
  if (setting === "cloudflare") return cloudflareConfigured() ? ["cloudflare"] : [];
  const order: AiProviderName[] = [];
  if (cloudflareConfigured()) order.push("cloudflare");
  if (groqConfigured()) order.push("groq");
  return order;
}

/** Big design requests use the stronger model; small edits use the cheap one. */
export function pickTier(message: string): AiTier {
  const text = message.toLowerCase();
  if (text.length > 220) return "smart";
  if (/(create|build|make|generate|design|banao|bnao|bana do|banado).{0,40}(website|web site|\bsite\b|pages?\b|homepage|landing)/.test(text)) return "smart";
  if (/(redesign|re-design|professional|luxury|premium|poori website|puri website|full website)/.test(text)) return "smart";
  return "fast";
}

async function callCloudflare(messages: AiMessage[], options: AiOptions): Promise<AiResult> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID as string;
  const token = process.env.CLOUDFLARE_API_TOKEN as string;
  const tier = options.tier ?? "fast";
  const model =
    tier === "smart"
      ? (process.env.CF_MODEL_SMART ?? DEFAULT_CF_SMART)
      : (process.env.CF_MODEL_FAST ?? DEFAULT_CF_FAST);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? (tier === "smart" ? 45000 : 25000));

  try {
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messages,
        temperature: options.temperature ?? 0.4,
        max_tokens: options.maxTokens ?? 2048,
        ...(options.json ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: controller.signal,
    });

    const data: unknown = await res.json().catch(() => null);
    const envelope = (typeof data === "object" && data !== null ? data : {}) as Record<string, unknown>;

    if (!res.ok || envelope.success === false) {
      console.error(`Cloudflare AI response ${res.status}:`, JSON.stringify(envelope.errors ?? envelope).slice(0, 400));
      throw new AiError(`Cloudflare AI request failed (${res.status})`, res.ok ? 502 : res.status || 502, "cloudflare", model);
    }

    const result = (envelope.result ?? {}) as Record<string, unknown>;
    const choices = Array.isArray(result.choices) ? (result.choices as Array<Record<string, unknown>>) : [];
    const message = (choices[0]?.message ?? {}) as Record<string, unknown>;

    let text = typeof message.content === "string" ? message.content : "";
    if (!text && typeof result.response === "string") text = result.response;
    if (!text && typeof result.response === "object" && result.response !== null) text = JSON.stringify(result.response);
    if (!text.trim()) throw new AiError("Cloudflare AI returned an empty answer", 502, "cloudflare", model);

    const usage = (result.usage ?? {}) as Record<string, unknown>;
    return {
      text,
      usage: {
        provider: "cloudflare",
        model,
        promptTokens: num(usage.prompt_tokens),
        completionTokens: num(usage.completion_tokens),
        neurons: num(usage.neurons),
      },
    };
  } catch (err) {
    if (err instanceof AiError) throw err;
    if (err instanceof Error && err.name === "AbortError") throw new AiError("Cloudflare AI timed out", 504, "cloudflare", model);
    throw new AiError("Could not reach Cloudflare AI", 502, "cloudflare", model);
  } finally {
    clearTimeout(timer);
  }
}

async function callGroq(messages: AiMessage[], options: AiOptions): Promise<AiResult> {
  const model = process.env.GROQ_MODEL ?? undefined;
  try {
    const result = await groqChatDetailed(messages, {
      json: options.json,
      temperature: options.temperature,
      maxTokens: options.maxTokens,
      timeoutMs: options.timeoutMs,
    });
    if (!result.text.trim()) throw new AiError("Groq returned an empty answer", 502, "groq", result.model);
    return {
      text: result.text,
      usage: {
        provider: "groq",
        model: result.model,
        promptTokens: result.promptTokens,
        completionTokens: result.completionTokens,
        neurons: null,
      },
    };
  } catch (err) {
    if (err instanceof AiError) throw err;
    if (err instanceof GroqError) throw new AiError(err.message, err.status, "groq", model ?? null);
    throw new AiError("Groq request failed", 502, "groq", model ?? null);
  }
}

/**
 * One call = at most one successful provider answer.
 * Authentication, bad-request and not-found errors are never retried and never fall back.
 */
export async function aiChat(messages: AiMessage[], options: AiOptions = {}): Promise<AiResult> {
  const order = providerOrder();
  if (order.length === 0) throw new AiError("No AI provider is configured", 500);

  let lastError: AiError | null = null;
  for (const provider of order) {
    try {
      return provider === "cloudflare" ? await callCloudflare(messages, options) : await callGroq(messages, options);
    } catch (err) {
      const error = err instanceof AiError ? err : new AiError("AI request failed", 502, provider);
      lastError = error;
      if (!error.retryable) throw error;
    }
  }
  throw lastError ?? new AiError("AI request failed", 502);
}