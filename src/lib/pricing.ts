import type { AiTool } from "@/lib/types";

export type PricingPlan = {
  tool: AiTool;
  plan: string;
  pricingModel: "seat" | "usage" | "custom";
  monthlyPricePerSeat: number | null;
  monthlyPriceOptions?: number[];
  monthlyPriceWhenBilledMonthly?: number | null;
  sourceUrl: string;
  verifiedOn: string;
  notes?: string;
};

const VERIFIED_ON = "2026-05-13";

export const PRICING_PLANS: PricingPlan[] = [
  {
    tool: "cursor",
    plan: "hobby",
    pricingModel: "seat",
    monthlyPricePerSeat: 0,
    sourceUrl: "https://cursor.com/pricing",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "cursor",
    plan: "pro",
    pricingModel: "seat",
    monthlyPricePerSeat: 20,
    sourceUrl: "https://cursor.com/pricing",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "cursor",
    plan: "business",
    pricingModel: "seat",
    monthlyPricePerSeat: 40,
    sourceUrl: "https://cursor.com/pricing",
    verifiedOn: VERIFIED_ON,
    notes: "Mapped from Cursor Teams pricing because the assignment names the plan Business.",
  },
  {
    tool: "cursor",
    plan: "enterprise",
    pricingModel: "custom",
    monthlyPricePerSeat: null,
    sourceUrl: "https://cursor.com/pricing",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "github-copilot",
    plan: "individual",
    pricingModel: "seat",
    monthlyPricePerSeat: 10,
    sourceUrl: "https://github.com/features/copilot/plans",
    verifiedOn: VERIFIED_ON,
    notes: "Mapped from GitHub Copilot Pro pricing because the assignment names the plan Individual.",
  },
  {
    tool: "github-copilot",
    plan: "business",
    pricingModel: "seat",
    monthlyPricePerSeat: 19,
    sourceUrl: "https://docs.github.com/copilot/concepts/billing/billing-for-enterprises",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "github-copilot",
    plan: "enterprise",
    pricingModel: "seat",
    monthlyPricePerSeat: 39,
    sourceUrl: "https://docs.github.com/copilot/concepts/billing/billing-for-enterprises",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "claude",
    plan: "free",
    pricingModel: "seat",
    monthlyPricePerSeat: 0,
    sourceUrl: "https://www.anthropic.com/pricing",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "claude",
    plan: "pro",
    pricingModel: "seat",
    monthlyPricePerSeat: 17,
    monthlyPriceWhenBilledMonthly: 20,
    sourceUrl: "https://www.anthropic.com/pricing?hsLang=en-us",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "claude",
    plan: "max",
    pricingModel: "seat",
    monthlyPricePerSeat: null,
    monthlyPriceOptions: [100, 200],
    sourceUrl: "https://support.anthropic.com/en/articles/11049744-how-much-does-the-max-plan-cost",
    verifiedOn: VERIFIED_ON,
    notes: "Claude Max currently has two public tiers, 5x and 20x usage.",
  },
  {
    tool: "claude",
    plan: "team",
    pricingModel: "seat",
    monthlyPricePerSeat: 25,
    monthlyPriceWhenBilledMonthly: 30,
    sourceUrl: "https://support.anthropic.com/en/articles/9267289-how-is-my-team-plan-bill-calculated",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "claude",
    plan: "enterprise",
    pricingModel: "custom",
    monthlyPricePerSeat: null,
    sourceUrl: "https://www.anthropic.com/pricing?hsLang=en-us",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "claude",
    plan: "api-direct",
    pricingModel: "usage",
    monthlyPricePerSeat: null,
    sourceUrl: "https://www.anthropic.com/pricing?hsLang=en-us",
    verifiedOn: VERIFIED_ON,
    notes: "Anthropic API is pay-as-you-go by model and can also use batch processing.",
  },
  {
    tool: "chatgpt",
    plan: "plus",
    pricingModel: "seat",
    monthlyPricePerSeat: 20,
    sourceUrl: "https://openai.com/chatgpt/pricing/",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "chatgpt",
    plan: "team",
    pricingModel: "seat",
    monthlyPricePerSeat: 20,
    monthlyPriceWhenBilledMonthly: 25,
    sourceUrl: "https://openai.com/business/chatgpt-pricing/",
    verifiedOn: VERIFIED_ON,
    notes: "Mapped from current ChatGPT Business pricing because Team was renamed to Business.",
  },
  {
    tool: "chatgpt",
    plan: "enterprise",
    pricingModel: "custom",
    monthlyPricePerSeat: null,
    sourceUrl: "https://openai.com/business/chatgpt-pricing/",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "chatgpt",
    plan: "api-direct",
    pricingModel: "usage",
    monthlyPricePerSeat: null,
    sourceUrl: "https://openai.com/api/pricing/",
    verifiedOn: VERIFIED_ON,
    notes: "API usage is pay-as-you-go, with additional savings possible through Batch API.",
  },
  {
    tool: "anthropic-api",
    plan: "api-direct",
    pricingModel: "usage",
    monthlyPricePerSeat: null,
    sourceUrl: "https://www.anthropic.com/pricing?hsLang=en-us",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "openai-api",
    plan: "api-direct",
    pricingModel: "usage",
    monthlyPricePerSeat: null,
    sourceUrl: "https://openai.com/api/pricing/",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "gemini",
    plan: "pro",
    pricingModel: "seat",
    monthlyPricePerSeat: 19.99,
    sourceUrl: "https://one.google.com/about/plans?hl=en_in",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "gemini",
    plan: "ultra",
    pricingModel: "seat",
    monthlyPricePerSeat: 249.99,
    sourceUrl: "https://one.google.com/about/ai-premium/?hc_location=ufi",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "gemini",
    plan: "api",
    pricingModel: "usage",
    monthlyPricePerSeat: null,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    verifiedOn: VERIFIED_ON,
  },
  {
    tool: "windsurf",
    plan: "standard",
    pricingModel: "seat",
    monthlyPricePerSeat: 20,
    sourceUrl: "https://windsurf.com/pricing",
    verifiedOn: VERIFIED_ON,
    notes: "Mapped from the current Windsurf Pro self-serve plan because the assignment does not define Windsurf sub-plans.",
  },
];

export function getPricingPlan(tool: AiTool, plan: string) {
  return PRICING_PLANS.find((entry) => entry.tool === tool && entry.plan === plan);
}

export function getPlanSeatBaseline(
  tool: AiTool,
  plan: string,
  monthlySpend: number,
  seats: number,
) {
  const pricingPlan = getPricingPlan(tool, plan);

  if (!pricingPlan || pricingPlan.pricingModel !== "seat") {
    return null;
  }

  if (pricingPlan.monthlyPricePerSeat !== null) {
    return pricingPlan.monthlyPricePerSeat;
  }

  if (!pricingPlan.monthlyPriceOptions || seats < 1) {
    return null;
  }

  const currentSeatCost = monthlySpend / seats;

  return pricingPlan.monthlyPriceOptions.reduce((closest, option) => {
    const closestDistance = Math.abs(closest - currentSeatCost);
    const optionDistance = Math.abs(option - currentSeatCost);

    return optionDistance < closestDistance ? option : closest;
  });
}

export function getCodingToolSeatBaseline(tool: AiTool) {
  if (tool === "cursor") {
    return 40;
  }

  if (tool === "github-copilot") {
    return 19;
  }

  if (tool === "windsurf") {
    return 20;
  }

  return null;
}
