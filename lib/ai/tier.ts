// path: lib/ai/tier.ts
import { pickTier, type AiMessage, type AiTier } from "@/lib/ai/provider";

const BUILD_INTENT =
  /(complete|full|whole|entire|poori|puri)\s+(website|site)|(create|build|make|generate|design|banao|bnao|bana\s*do)\b.{0,40}\b(website|site|pages?)\b|redesign|from scratch|rebuild|redo/i;

/** Chat-aware version of pickTier. A short answer such as "Maestra" must not drop a big build to the small model. */
export function pickTierWithContext(message: string, history: AiMessage[]): { tier: AiTier; isBuild: boolean } {
  const recentCustomer = history
    .filter((item) => item.role === "user")
    .slice(-3)
    .map((item) => item.content)
    .join(" ");
  const lastAssistant = [...history].reverse().find((item) => item.role === "assistant")?.content ?? "";
  const answeringQuestion = /\?\s*$/.test(lastAssistant.trim()) || /what (kind|type)|which (kind|type)/i.test(lastAssistant);

  const isBuild = BUILD_INTENT.test(message) || (answeringQuestion && BUILD_INTENT.test(recentCustomer));
  if (isBuild) return { tier: "smart", isBuild: true };
  return { tier: pickTier(message), isBuild: false };
}