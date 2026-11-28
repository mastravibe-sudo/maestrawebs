// path: lib/services/plans.ts
export type PlanKey = "free" | "pro" | "premium";

export interface PlanConfig {
  key: PlanKey;
  label: string;
  /** AI assistant messages a customer can send per day. */
  aiDailyLimit: number;
  /** Whether the AI may replace the whole page in one go. */
  aiCanReplaceSite: boolean;
  /** Plain-language feature list. The AI is only allowed to mention what is listed here. */
  features: string[];
}

export const PLANS: Record<PlanKey, PlanConfig> = {
  free: {
    key: "free",
    label: "Free",
    aiDailyLimit: 200,
    aiCanReplaceSite: true,
    features: ["Visual editor with sections and elements", "Website templates", "AI assistant with a daily message limit"],
  },
  pro: {
    key: "pro",
    label: "Pro",
    aiDailyLimit: 100,
    aiCanReplaceSite: true,
    features: ["Everything in Free", "Higher daily AI message limit"],
  },
  premium: {
    key: "premium",
    label: "Premium",
    aiDailyLimit: 300,
    aiCanReplaceSite: true,
    features: ["Everything in Pro", "Highest daily AI message limit"],
  },
};

export function normalizePlan(value: unknown): PlanKey {
  if (value === "premium") return "premium";
  if (value === "pro" || value === "paid") return "pro";
  return "free";
}
