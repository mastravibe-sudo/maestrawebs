// path: lib/ai/honest-reply.ts
import type { AiAction, RejectedAction } from "@/lib/services/ai-actions";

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

/**
 * The model writes its reply before the actions are checked, so it can claim things that did not happen.
 * This removes sentences that claim images, pages or sections the valid actions do not contain,
 * and adds what was really skipped.
 */
export function honestReply({ reply, actions, rejected, userMessage }: HonestReplyInput): string {
  const sentences = reply.split(/(?<=[.!?\u06D4])\s+/).filter((sentence) => sentence.trim().length > 0);

  const kept = sentences.filter((sentence) => {
    const claims = CLAIM_EN.test(sentence) || CLAIM_UR.test(sentence);
    if (!claims) return true;
    if (MEDIA_NOUN.test(sentence)) return false; // the assistant cannot add images or logos at all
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

  if (MEDIA_NOUN.test(userMessage) && !/upload/i.test(text)) {
    text += "\n\nI cannot add images or logos yet. You can upload your own with the image picker.";
  }

  return text;
}