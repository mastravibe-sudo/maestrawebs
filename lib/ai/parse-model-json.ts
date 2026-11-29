// path: lib/ai/parse-model-json.ts

export type ParseResult =
  | { ok: true; value: Record<string, unknown> }
  | { ok: false; reason: "empty" | "truncated" | "invalid" };

function tryParse(text: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

interface Scan {
  /** Index just after the closing brace of the first object, or -1 when it never closes. */
  end: number;
  /** True when the text ends while inside an object or a string. */
  cutOff: boolean;
}

/** Walks the first {...} object, aware of strings and escapes. */
function scanFirstObject(text: string, start: number): Scan {
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < text.length; i += 1) {
    const char = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === "{") depth += 1;
    else if (char === "}") {
      depth -= 1;
      if (depth === 0) return { end: i + 1, cutOff: false };
    }
  }
  return { end: -1, cutOff: depth > 0 || inString };
}

/**
 * Accepts plain JSON, JSON inside ``` fences, and JSON surrounded by other text.
 * Reports whether a failure looks like a cut-off answer.
 */
export function parseModelJson(raw: string): ParseResult {
  const text = raw.trim();
  if (!text) return { ok: false, reason: "empty" };

  const candidates: string[] = [text];

  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) candidates.push(fenced[1].trim());

  const start = text.indexOf("{");
  let cutOff = false;
  if (start >= 0) {
    const scan = scanFirstObject(text, start);
    if (scan.end > 0) candidates.push(text.slice(start, scan.end));
    else cutOff = scan.cutOff;
    const last = text.lastIndexOf("}");
    if (last > start) candidates.push(text.slice(start, last + 1));
  }

  for (const candidate of candidates) {
    const value = tryParse(candidate);
    if (value) return { ok: true, value };
  }

  return { ok: false, reason: cutOff ? "truncated" : "invalid" };
}

export function describeParseFailure(result: ParseResult): string {
  if (result.ok) return "";
  if (result.reason === "empty") return "The AI returned an empty answer, so nothing was changed. Please try again.";
  if (result.reason === "truncated") {
    return "The AI's answer was cut off, so nothing was changed. Try a smaller request, or ask again.";
  }
  return "The AI replied in an unexpected format, so nothing was changed. Please try again.";
}