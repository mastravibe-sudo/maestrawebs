// path: lib/ai/honest-reply.ts
import type { AiAction } from "@/lib/services/ai-actions";

export interface RejectedAction {
  type: string;
  reason: string;
}

interface HonestReplyInput {
  /** The model's own text. Only trusted as a short introduction. */
  reply: string;
  /** Actions that passed validation. */
  actions: AiAction[];
  /** Actions that were dropped, with the reason. */
  rejected: RejectedAction[];
  userMessage: string;
}

const MEDIA_NOUN = /\b(images?|photos?|pictures?|pics?|logos?|tasveer\w*|tasweer\w*)\b/i;
const PAGE_NOUN = /\bpages?\b/i;
const SECTION_NOUN = /\bsections?\b/i;
const CLAIM_EN = /\b(added|created|inserted|included|generated|built|placed|attached|put|set|designed|has been|have been|is now|are now)\b/i;
const CLAIM_UR = /\b(?:add|shamil|bana|laga|rakh|set|dal|daal)\w*\s+(?:kar\s+)?(?:diy[ae]|dee|di)\b|\b(?:ho\s+gay[ae]|lag\s+gay[ae])\b/i;

/** Things the editor cannot do yet. The assistant must not promise them. */
const UNSUPPORTED_FEATURES: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\b(header|navigation|navbar|nav bar|menu bar|dropdown)\b/i, label: "a custom header with navigation links" },
  { pattern: /\b(sliders?|carousels?|slideshow)\b/i, label: "sliders and carousels" },
  { pattern: /\b(animations?|hover|parallax|transitions?)\b/i, label: "animations and hover effects" },
  { pattern: /\b(checkout|cart|online order\w*|ordering|booking|reservations?|payments?)\b/i, label: "online ordering, booking and payments" },
  { pattern: /\bblog\b/i, label: "a blog" },
  { pattern: /\b(contact form|forms?)\b/i, label: "forms that collect messages" },
];
const PLAN_VERB = /\b(create|add|build|include|design|make|implement|set up|will have|i'll|i will|i'm)\b/i;

const PAGE_ACTIONS: AiAction["type"][] = ["add_page", "rename_page", "remove_page"];
const SECTION_ACTIONS: AiAction["type"][] = [
  "add_section",
  "update_section",
  "remove_section",
  "move_section",
  "replace_sections",
  "apply_preset",
];

function has(actions: AiAction[], types: AiAction["type"][]): boolean {
  return actions.some((action) => types.includes(action.type));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Compares the actions the model proposed with the ones that survived validation.
 * Every proposed action without a matching valid one is reported as rejected.
 */
export function describeRejected(proposed: unknown, valid: AiAction[], canReplaceSite: boolean): RejectedAction[] {
  if (!Array.isArray(proposed)) return [];

  const remaining: string[] = valid.map((action) => action.type);
  const rejected: RejectedAction[] = [];

  for (const item of proposed) {
    const type = isRecord(item) && typeof item.type === "string" ? item.type : "unknown";
    const index = remaining.indexOf(type);
    if (index >= 0) {
      remaining.splice(index, 1);
      continue;
    }
    rejected.push({
      type,
      reason: type === "replace_sections" && !canReplaceSite ? "not available on your plan" : "it did not match your site",
    });
  }

  return rejected;
}

/**
 * The model writes its reply before the actions are checked, so it can claim things that did not happen.
 * This removes sentences that claim images, pages or sections the valid actions do not contain,
 * and adds what was really skipped.
 */
export function honestReply({ reply, actions, rejected, userMessage }: HonestReplyInput): string {
  const sentences = (reply.match(/[^.!?\u06D4]+[.!?\u06D4]*/g) ?? []).map((sentence) => sentence.trim()).filter(Boolean);

  let droppedMedia = false;
  const kept = sentences.filter((sentence) => {
    const claims = CLAIM_EN.test(sentence) || CLAIM_UR.test(sentence);
    // Promises of things the editor cannot do (header menus, sliders, animations...) are removed.
    if ((claims || PLAN_VERB.test(sentence)) && UNSUPPORTED_FEATURES.some((feature) => feature.pattern.test(sentence))) {
      return false;
    }
    if (!claims) return true;
    if (MEDIA_NOUN.test(sentence)) {
      droppedMedia = true; // the assistant cannot add images or logos at all
      return false;
    }
    if (PAGE_NOUN.test(sentence) && !has(actions, PAGE_ACTIONS)) return false;
    if (SECTION_NOUN.test(sentence) && !has(actions, SECTION_ACTIONS)) return false;
    return true;
  });

  let text = kept.join(" ").trim();
  if (!text) text = actions.length > 0 ? "Here are the changes I suggest." : "I did not make any change.";

  if (rejected.length > 0) {
    const list = rejected
      .slice(0, 4)
      .map((item) => `${item.type.replace(/_/g, " ")} (${item.reason})`)
      .join("; ");
    text += `\n\nNot applied: ${list}.`;
  }

  const requested = UNSUPPORTED_FEATURES.filter((feature) => feature.pattern.test(userMessage)).map((feature) => feature.label);
  if (requested.length > 0) {
    text += `\n\nNot available yet: ${requested.join("; ")}. I did what the editor can do today.`;
  }

  if ((droppedMedia || MEDIA_NOUN.test(userMessage)) && !/upload/i.test(text)) {
    text += "\n\nI cannot add images yet. You can upload your own images or logos with the image picker.";
  }

  return text;
}