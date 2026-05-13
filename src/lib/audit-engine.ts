import {
  applyOverlapRecommendations,
  buildAuditMeta,
  buildToolRecommendations,
  sortRecommendationsBySavings,
} from "@/lib/recommendations";
import type { AuditResult, SpendInput } from "@/lib/types";

export function runAudit(input: SpendInput): AuditResult {
  const baseRecommendations = buildToolRecommendations(input);
  const overlapAdjustedRecommendations = applyOverlapRecommendations(
    input,
    baseRecommendations,
  );
  const tools = sortRecommendationsBySavings(overlapAdjustedRecommendations);

  return {
    tools,
    ...buildAuditMeta(tools),
  };
}
