// path: lib/ai/groq.ts
import "server-only";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
export const DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b";

export interface GroqMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface GroqOptions {
  model?: string;
  json?: boolean;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}

export interface GroqResult {
  text: string;
  model: string;
  promptTokens: number | null;
  completionTokens: number | null;
}

export class GroqError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "GroqError";
    this.status = status;
  }
}

const num = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);

export async function groqChatDetailed(messages: GroqMessage[], options: GroqOptions = {}): Promise<GroqResult> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new GroqError("GROQ_API_KEY is not set", 500);

  const model = options.model ?? process.env.GROQ_MODEL ?? DEFAULT_GROQ_MODEL;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 30000);

  try {
    const res = await fetch(GROQ_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        messages,
        temperature: options.temperature ?? 0.4,
        max_tokens: options.maxTokens ?? 2048,
        ...(options.json ? { response_format: { type: "json_object" } } : {}),
        // gpt-oss models spend tokens on thinking. Keep it short so the JSON answer is not cut off.
        ...(model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low" } : {}),
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 400);
      console.error(`Groq response ${res.status}:`, detail);
      throw new GroqError(`Groq request failed (${res.status})`, res.status);
    }

    const data = await res.json();
    return {
      text: data.choices?.[0]?.message?.content ?? "",
      model,
      promptTokens: num(data.usage?.prompt_tokens),
      completionTokens: num(data.usage?.completion_tokens),
    };
  } catch (err) {
    if (err instanceof GroqError) throw err;
    if (err instanceof Error && err.name === "AbortError") throw new GroqError("Groq request timed out", 504);
    throw new GroqError("Could not reach Groq", 502);
  } finally {
    clearTimeout(timer);
  }
}

/** Kept for existing callers. */
export async function groqChat(messages: GroqMessage[], options: GroqOptions = {}): Promise<string> {
  return (await groqChatDetailed(messages, options)).text;
}