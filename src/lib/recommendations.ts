import { getPlanLabel, getToolLabel } from "@/lib/tool-catalog";
import { getCodingToolSeatBaseline, getPlanSeatBaseline, getPricingPlan } from "@/lib/pricing";
import type { AiTool, AuditResult, SpendInput, ToolAuditResult, ToolSpendInput } from "@/lib/types";

type DraftRecommendation = {
  badge: ToolAuditResult["badge"];
  recommendation: string;
  monthlySavings: number;
  reasoning: string;
  priority: number;
};

type ToolContext = {
  input: SpendInput;
  tool: ToolSpendInput;
};

const API_DIRECT_TOOLS = new Set<AiTool>(["anthropic-api", "openai-api"]);

function roundCurrency(value: number) {
  return Math.max(0, Math.round(value * 100) / 100);
}

function buildDefaultRecommendation(): DraftRecommendation {
  return {
    badge: "keep",
    recommendation: "Keep current setup",
    monthlySavings: 0,
    reasoning:
      "No defensible savings rule fired for this tool from seats, plan fit, overlap, or public pricing baselines.",
    priority: 0,
  };
}

function buildPublicRateGapRecommendation({ tool }: ToolContext): DraftRecommendation | null {
  const pricingPlan = getPricingPlan(tool.tool, tool.plan);
  const seatBaseline = getPlanSeatBaseline(
    tool.tool,
    tool.plan,
    tool.monthlySpend,
    Math.max(tool.seats, 1),
  );

  if (!pricingPlan || pricingPlan.pricingModel !== "seat" || seatBaseline === null) {
    return null;
  }

  const baselineSpend = seatBaseline * tool.seats;
  const gap = roundCurrency(tool.monthlySpend - baselineSpend);

  if (gap < 5) {
    return null;
  }

  return {
    badge: "review",
    recommendation: "Move onto current public pricing",
    monthlySavings: gap,
    reasoning:
      "Your entered spend is above the current public list price for this plan. Review legacy billing, renewal cadence, or extra seats if the higher rate is no longer intentional.",
    priority: 1,
  };
}

function buildSameVendorDowngradeRecommendation({
  input,
  tool,
}: ToolContext): DraftRecommendation | null {
  const singleOperator = input.teamSize <= 2 && tool.seats <= 2;

  if (tool.tool === "cursor" && tool.plan === "business" && tool.seats === 1) {
    const targetSeatPrice = getPlanSeatBaseline("cursor", "pro", tool.monthlySpend, tool.seats);

    if (targetSeatPrice === null) {
      return null;
    }

    return {
      badge: "downgrade",
      recommendation: "Shift Cursor to Pro",
      monthlySavings: roundCurrency(tool.monthlySpend - targetSeatPrice * tool.seats),
      reasoning:
        "A one-seat Cursor Business setup usually carries admin overhead without enough team-management benefit to justify the higher seat price.",
      priority: 3,
    };
  }

  if (tool.tool === "github-copilot" && tool.plan === "business" && singleOperator) {
    const targetSeatPrice = getPlanSeatBaseline(
      "github-copilot",
      "individual",
      tool.monthlySpend,
      tool.seats,
    );

    if (targetSeatPrice === null) {
      return null;
    }

    return {
      badge: "downgrade",
      recommendation: "Use Copilot Individual",
      monthlySavings: roundCurrency(tool.monthlySpend - targetSeatPrice * tool.seats),
      reasoning:
        "For a one- or two-person setup, GitHub Copilot Business usually costs more than the individual plan without adding much procurement value.",
      priority: 3,
    };
  }

  if (tool.tool === "chatgpt" && tool.plan === "team" && singleOperator) {
    const targetSeatPrice = getPlanSeatBaseline("chatgpt", "plus", tool.monthlySpend, tool.seats);

    if (targetSeatPrice === null) {
      return null;
    }

    return {
      badge: "downgrade",
      recommendation: "Use ChatGPT Plus",
      monthlySavings: roundCurrency(tool.monthlySpend - targetSeatPrice * tool.seats),
      reasoning:
        "ChatGPT Team is now a business workspace product. Very small teams often get better economics from individual Plus seats unless they actively need the shared workspace and admin controls.",
      priority: 3,
    };
  }

  if (tool.tool === "claude" && tool.plan === "team" && singleOperator) {
    const targetSeatPrice = getPlanSeatBaseline("claude", "pro", tool.monthlySpend, tool.seats);

    if (targetSeatPrice === null) {
      return null;
    }

    return {
      badge: "downgrade",
      recommendation: "Use Claude Pro",
      monthlySavings: roundCurrency(tool.monthlySpend - targetSeatPrice * tool.seats),
      reasoning:
        "Claude Team is priced for collaborative workspaces. Very small teams often keep similar day-to-day capability on Claude Pro while spending less.",
      priority: 3,
    };
  }

  return null;
}

function buildApiOptimizationRecommendation({ tool }: ToolContext): DraftRecommendation | null {
  const isApiDirect =
    API_DIRECT_TOOLS.has(tool.tool) ||
    tool.plan === "api-direct" ||
    (tool.tool === "gemini" && tool.plan === "api");

  if (!isApiDirect || tool.monthlySpend < 500) {
    return null;
  }

  const batchEligibleShare = tool.monthlySpend >= 2000 ? 0.25 : 0.2;
  const batchDiscount = 0.5;
  const monthlySavings = roundCurrency(tool.monthlySpend * batchEligibleShare * batchDiscount);

  if (monthlySavings < 25) {
    return null;
  }

  return {
    badge: "credits",
    recommendation: "Route async work through batch pricing",
    monthlySavings,
    reasoning:
      "OpenAI, Anthropic, and Gemini all publish lower-cost batch or async pricing paths. This estimate assumes only a modest share of your API traffic can move off the interactive path.",
    priority: 2,
  };
}

function getBestRecommendation(context: ToolContext): DraftRecommendation {
  const candidates = [
    buildDefaultRecommendation(),
    buildPublicRateGapRecommendation(context),
    buildSameVendorDowngradeRecommendation(context),
    buildApiOptimizationRecommendation(context),
  ].filter((candidate): candidate is DraftRecommendation => Boolean(candidate));

  return candidates.sort((left, right) => {
    if (right.monthlySavings !== left.monthlySavings) {
      return right.monthlySavings - left.monthlySavings;
    }

    return right.priority - left.priority;
  })[0];
}

export function buildToolRecommendations(input: SpendInput): ToolAuditResult[] {
  return input.tools.map((tool) => {
    const recommendation = getBestRecommendation({ input, tool });

    return {
      tool: tool.tool,
      toolLabel: getToolLabel(tool.tool),
      plan: tool.plan,
      planLabel: getPlanLabel(tool.tool, tool.plan),
      badge: recommendation.badge,
      currentSpend: tool.monthlySpend,
      recommendation: recommendation.recommendation,
      monthlySavings: roundCurrency(recommendation.monthlySavings),
      annualSavings: roundCurrency(recommendation.monthlySavings * 12),
      reasoning: recommendation.reasoning,
    };
  });
}

export function applyOverlapRecommendations(
  input: SpendInput,
  recommendations: ToolAuditResult[],
): ToolAuditResult[] {
  if (!["coding", "mixed"].includes(input.primaryUseCase) || input.teamSize < 3) {
    return recommendations;
  }

  const codingTools = input.tools.filter((tool) =>
    ["cursor", "github-copilot", "windsurf"].includes(tool.tool),
  );
  const nearFullCoverage = codingTools.filter(
    (tool) => tool.seats >= Math.max(2, Math.ceil(input.teamSize * 0.8)),
  );

  if (nearFullCoverage.length < 2) {
    return recommendations;
  }

  const mostExpensiveOverlap = nearFullCoverage
    .map((tool) => ({
      tool,
      seatBaseline: getCodingToolSeatBaseline(tool.tool),
    }))
    .filter(
      (candidate): candidate is { tool: ToolSpendInput; seatBaseline: number } =>
        candidate.seatBaseline !== null,
    )
    .sort((left, right) => right.seatBaseline - left.seatBaseline)[0];

  if (!mostExpensiveOverlap) {
    return recommendations;
  }

  const targetPilotSeats = Math.max(2, Math.ceil(input.teamSize * 0.25));
  const reducibleSeats = Math.max(0, mostExpensiveOverlap.tool.seats - targetPilotSeats);

  if (reducibleSeats < 1) {
    return recommendations;
  }

  const actualSeatCost = mostExpensiveOverlap.tool.monthlySpend / mostExpensiveOverlap.tool.seats;
  const seatCostForSavings = Math.min(actualSeatCost, mostExpensiveOverlap.seatBaseline);
  const overlapSavings = roundCurrency(reducibleSeats * seatCostForSavings);

  return recommendations.map((result) => {
    if (result.tool !== mostExpensiveOverlap.tool.tool || overlapSavings <= result.monthlySavings) {
      return result;
    }

    return {
      ...result,
      badge: "consolidate",
      recommendation: "Trim overlapping coding seats",
      monthlySavings: overlapSavings,
      annualSavings: roundCurrency(overlapSavings * 12),
      reasoning:
        "Your stack shows multiple coding assistants covering nearly the full team. Keeping one primary tool and a smaller pilot on the overlap product is the cleanest defensible consolidation move.",
    };
  });
}

export function sortRecommendationsBySavings(recommendations: ToolAuditResult[]) {
  return [...recommendations].sort((a, b) => b.monthlySavings - a.monthlySavings);
}

export function buildAuditMeta(recommendations: ToolAuditResult[]): Pick<
  AuditResult,
  | "totalMonthlySavings"
  | "totalAnnualSavings"
  | "confidenceScore"
  | "efficientSetup"
  | "shouldPromoteConsultation"
  | "statusMessage"
  | "consultationMessage"
> {
  const totalMonthlySavings = roundCurrency(
    recommendations.reduce((sum, recommendation) => sum + recommendation.monthlySavings, 0),
  );
  const totalAnnualSavings = roundCurrency(totalMonthlySavings * 12);
  const efficientSetup = totalMonthlySavings < 100;
  const shouldPromoteConsultation = totalMonthlySavings > 500;

  let confidenceScore = 94;

  for (const recommendation of recommendations) {
    if (recommendation.badge === "consolidate") {
      confidenceScore -= 6;
    }

    if (recommendation.badge === "credits") {
      confidenceScore -= 5;
    }

    if (recommendation.badge === "review") {
      confidenceScore -= 2;
    }

    if (recommendation.plan === "enterprise") {
      confidenceScore -= 7;
    }
  }

  confidenceScore = Math.max(68, Math.min(98, confidenceScore));

  const statusMessage = efficientSetup
    ? "Your setup is already efficient."
    : shouldPromoteConsultation
      ? "There is enough recoverable spend here to justify a Credex consultation."
      : "There is a credible optimization path without assuming unrealistic savings.";

  const consultationMessage = shouldPromoteConsultation
    ? "Credex can help turn the highest-impact savings into a vendor negotiation and policy cleanup plan."
    : null;

  return {
    totalMonthlySavings,
    totalAnnualSavings,
    confidenceScore,
    efficientSetup,
    shouldPromoteConsultation,
    statusMessage,
    consultationMessage,
  };
}
