const fs = require('fs');
const report = [];

// All-or-nothing per file: if one edit cannot be placed, the file is left untouched.
function patchFile(file, edits) {
  if (!fs.existsSync(file)) { report.push('MISSING FILE  ' + file); return; }
  let s = fs.readFileSync(file, 'utf8');
  const crlf = s.includes('\r\n');
  s = s.replace(/\r\n/g, '\n');
  let changed = false;
  for (const [a, b] of edits) {
    if (s.includes(b)) continue;
    if (!s.includes(a)) { report.push('SKIPPED       ' + file + '  (anchor not found: ' + a.slice(0, 60).replace(/\n/g, ' ') + ')'); return; }
    s = s.replace(a, () => b);
    changed = true;
  }
  if (changed) { fs.writeFileSync(file, crlf ? s.replace(/\n/g, '\r\n') : s); report.push('patched       ' + file); }
  else report.push('already ok    ' + file);
}
const L = (...x) => x.join('\n');

// ---------- lib/supabase/server.ts: do not swallow real cookie errors ----------
patchFile('lib/supabase/server.ts', [
  ['export async function createClient() {',
   L('/** Server Components cannot write cookies; that is expected and safe when the proxy refreshes the session. */',
     'function isReadOnlyCookiesError(error: unknown): boolean {',
     '  return error instanceof Error && /cookies can only be modified|read-only/i.test(error.message);',
     '}',
     '',
     'export async function createClient() {')],
  ['          } catch {\n',
   L('          } catch (error) {',
     '            if (!isReadOnlyCookiesError(error)) {',
     '              console.error("Supabase could not refresh the session cookies:", error);',
     '            }')],
]);

// ---------- lib/ai/provider.ts: a failed answer with HTTP 200 is a retryable 502, not a 200 error ----------
patchFile('lib/ai/provider.ts', [
  ['throw new AiError(`Cloudflare AI request failed (${res.status})`, res.status || 502, "cloudflare", model);',
   'throw new AiError(`Cloudflare AI request failed (${res.status})`, res.ok ? 502 : res.status || 502, "cloudflare", model);'],
]);

// ---------- lib/ai/plan.ts: a connection error must not turn a paid customer into a free one ----------
patchFile('lib/ai/plan.ts', [
  ['/**\n * Reads the customer\'s plan from profiles.plan. Any error or missing value means "free".',
   '/**\n * Reads the customer\'s plan from profiles.plan. A missing row means "free". A query error is thrown,\n * so a connection problem can never silently downgrade a paid customer.'],
  ['  if (error || !data) return "free";', L('  if (error) throw error;', '  if (!data) return "free";')],
]);

// ---------- lib/ai/honest-reply.ts: self-contained types, no regex lookbehind, rejected-action helper ----------
patchFile('lib/ai/honest-reply.ts', [
  ['import type { AiAction, RejectedAction } from "@/lib/services/ai-actions";',
   L('import type { AiAction } from "@/lib/services/ai-actions";', '', 'export interface RejectedAction {', '  type: string;', '  reason: string;', '}')],
  ['const sentences = reply.split(/(?<=[.!?\\u06D4])\\s+/).filter((sentence) => sentence.trim().length > 0);',
   'const sentences = (reply.match(/[^.!?\\u06D4]+[.!?\\u06D4]*/g) ?? []).map((sentence) => sentence.trim()).filter((sentence) => sentence.length > 0);'],
  ['  return text;\n}',
   L('  return text;', '}', '',
     '/** Compares what the model proposed with what passed validation. Matching is by action type and count. */',
     'export function describeRejected(proposed: unknown, valid: AiAction[], canReplaceSite: boolean): RejectedAction[] {',
     '  if (!Array.isArray(proposed)) return [];',
     '  const remaining = valid.map((action) => action.type as string);',
     '  const rejected: RejectedAction[] = [];',
     '  for (const item of proposed) {',
     '    const type = typeof item === "object" && item !== null && typeof (item as { type?: unknown }).type === "string" ? (item as { type: string }).type : "unknown";',
     '    const index = remaining.indexOf(type);',
     '    if (index >= 0) {',
     '      remaining.splice(index, 1);',
     '      continue;',
     '    }',
     '    rejected.push({ type, reason: type === "replace_sections" && !canReplaceSite ? "not available on your plan" : "it did not match your site" });',
     '  }',
     '  return rejected;',
     '}')],
]);

// ---------- app/api/ai/assistant/route.ts ----------
patchFile('app/api/ai/assistant/route.ts', [
  ['import { PLANS } from "@/lib/services/plans";',
   L('import { PLANS, type PlanKey } from "@/lib/services/plans";',
     'import { describeParseFailure, parseModelJson } from "@/lib/ai/parse-model-json";',
     'import { describeRejected, honestReply } from "@/lib/ai/honest-reply";',
     'import { isTransientSupabaseError } from "@/lib/supabase/errors";')],
  [L('function parseModelJson(raw: string): Record<string, unknown> | null {',
     '  const attempt = (text: string): Record<string, unknown> | null => {',
     '    try {',
     '      const value: unknown = JSON.parse(text);',
     '      return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;',
     '    } catch {',
     '      return null;',
     '    }',
     '  };',
     '',
     '  const direct = attempt(raw);',
     '  if (direct) return direct;',
     '  const start = raw.indexOf("{");',
     '  const end = raw.lastIndexOf("}");',
     '  return start >= 0 && end > start ? attempt(raw.slice(start, end + 1)) : null;',
     '}',
     '',
     'export async function POST'),
   L('/** A Supabase connection problem is a temporary service error. It is never a login problem. */',
     'function unavailable() {',
     '  return fail("The service is temporarily unavailable. Please try again in a moment.", 503);',
     '}',
     '',
     'export async function POST')],
  [L('  const {', '    data: { user },', '  } = await supabase.auth.getUser();', '  if (!user) return fail("Please log in again.", 401);'),
   L('  const {',
     '    data: { user },',
     '    error: authError,',
     '  } = await supabase.auth.getUser();',
     '  if (!user) {',
     '    // Only a genuinely missing or invalid session is an authentication error.',
     '    if (authError && isTransientSupabaseError(authError)) {',
     '      console.error("Supabase auth check failed (connection):", authError.message);',
     '      return unavailable();',
     '    }',
     '    return fail("Please log in again.", 401);',
     '  }')],
  [L('  const { data: site } = await supabase', '    .from("sites")', '    .select("id")', '    .eq("id", siteId)', '    .eq("owner_id", user.id)', '    .maybeSingle();', '  if (!site) return fail("Site not found.", 404);'),
   L('  const { data: site, error: siteError } = await supabase',
     '    .from("sites")', '    .select("id")', '    .eq("id", siteId)', '    .eq("owner_id", user.id)', '    .maybeSingle();',
     '  if (siteError) {',
     '    console.error("Site lookup failed:", siteError.message);',
     '    return isTransientSupabaseError(siteError) ? unavailable() : fail("Could not load your site. Please try again.", 500);',
     '  }',
     '  if (!site) return fail("Site not found.", 404);')],
  ['  const plan = await getUserPlan(supabase, user.id);',
   L('  let plan: PlanKey;',
     '  try {',
     '    plan = await getUserPlan(supabase, user.id);',
     '  } catch (err) {',
     '    console.error("Plan lookup failed:", err);',
     '    return isTransientSupabaseError(err) ? unavailable() : fail("Could not check your plan. Please try again.", 500);',
     '  }')],
  [L('  if (usageError || typeof used !== "number") {', '    console.error("consume_ai_message failed:", usageError);', '    return fail("AI usage could not be checked. Please try again.", 500);', '  }'),
   L('  // The usage check is never skipped and never retried automatically (a retry could use up a second message).',
     '  if (usageError || typeof used !== "number") {',
     '    console.error("consume_ai_message failed:", usageError?.message ?? "unexpected result");',
     '    return usageError && isTransientSupabaseError(usageError) ? unavailable() : fail("AI usage could not be checked. Please try again.", 500);',
     '  }')],
  ['  const parsed = parseModelJson(raw);', L('  const parseResult = parseModelJson(raw);', '  const parsed = parseResult.ok ? parseResult.value : null;')],
  ['    reply = `${reply} Replacing the whole page is not available on your plan.`.trim();', '    // reported below, with the other rejected actions'],
  ['      ? "I could not understand the AI response. Please try again."', '      ? describeParseFailure(parseResult)'],
  [L('  const proposed = parsed && Array.isArray(parsed.actions) ? parsed.actions.length : 0;',
     '  const skipped = Math.max(0, proposed - actions.length);',
     '  if (skipped > 0 && actions.length === 0) {',
     '    reply = `${reply}\\n\\n(None of the suggested changes were valid, so nothing was changed.)`;',
     '  } else if (skipped > 0) {',
     '    reply = `${reply}\\n\\n(${skipped} suggested change${skipped === 1 ? " was" : "s were"} not valid and skipped.)`;',
     '  }'),
   L('  const rejected = describeRejected(parsed ? parsed.actions : undefined, actions, config.aiCanReplaceSite);',
     '  reply = honestReply({ reply, actions, rejected, userMessage: message });')],
]);

console.log(report.join('\n'));
console.log(report.some((r) => r.startsWith('SKIPPED') || r.startsWith('MISSING')) ? '\nSome files were NOT changed. Send the lines above.' : '\nRepair patch applied.');