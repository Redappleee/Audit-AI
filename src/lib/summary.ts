import OpenAI from "openai";
import { getOptionalEnv } from "@/lib/env";
import { getOpenAIClient } from "@/lib/openai";
import type { AuditResult, SpendInput } from "@/lib/types";

export const SUMMARY_MODEL = "gpt-5.4-mini";
const SUMMARY_TIMEOUT_MS = 8000;

export type SummarySource = "ai" | "fallback";

export type SummaryResult = {
  summary: string;
  source: SummarySource;
  reason:
    | "ok"
    | "missing_api_key"
    | "timeout"
    | "quota_exceeded"
    | "invalid_response"
    | "api_error";
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function getTopFindings(result: AuditResult) {
  return result.tools
    .filter((tool) => tool.monthlySavings > 0)
    .slice(0, 3)
    .map((tool) => ({
      tool: tool.toolLabel,
      recommendation: tool.recommendation,
      monthlySavings: tool.monthlySavings,
      reasoning: tool.reasoning,
    }));
}

export function buildSummaryPrompt(input: SpendInput, result: AuditResult) {
  return `You are writing a concise AI spend audit summary for a startup founder or engineering manager.

Write one paragraph of about 90 to 120 words.
Use an actionable, confident, founder-friendly tone.
Base the summary only on the deterministic audit data provided below.
Do not invent vendor features, savings, or usage patterns.
Do not mention confidence score numerically unless it helps decision-making.
Do not use bullet points, markdown, headings, or JSON.
If savings are below $100/month, be honest that the setup is already efficient.
If savings exceed $500/month, mention that a Credex consultation could help operationalize the savings.

Audit input:
${JSON.stringify(input, null, 2)}

Audit result:
${JSON.stringify(
    {
      totalMonthlySavings: result.totalMonthlySavings,
      totalAnnualSavings: result.totalAnnualSavings,
      efficientSetup: result.efficientSetup,
      shouldPromoteConsultation: result.shouldPromoteConsultation,
      statusMessage: result.statusMessage,
      topFindings: getTopFindings(result),
    },
    null,
    2,
  )}`;
}

export function buildFallbackSummary(input: SpendInput, result: AuditResult) {
  const topFinding = result.tools.find((tool) => tool.monthlySavings > 0);
  const primaryUseCase = input.primaryUseCase;
  const monthlySavings = formatCurrency(result.totalMonthlySavings);
  const annualSavings = formatCurrency(result.totalAnnualSavings);

  if (result.efficientSetup) {
    return `Your team’s ${primaryUseCase} setup already looks efficient. The audit only found about ${monthlySavings} in monthly upside, which suggests your current mix of seats and plans is relatively tight. Keep an eye on renewal timing, new seat growth, and any future overlap between tools, but there is no strong evidence of major waste today. This is the kind of result that gives you confidence to stay disciplined rather than forcing an unnecessary tool migration.`;
  }

  if (!topFinding) {
    return `Your AI stack shows a credible path to about ${monthlySavings} in monthly savings, or roughly ${annualSavings} a year, without forcing unrealistic changes. The main opportunity is to tighten plan fit and keep procurement aligned with how the team actually works. Focus first on the tools with the clearest seat or pricing mismatch, then review direct API usage for any async workloads that could move onto cheaper processing paths.`;
  }

  const consultationSentence = result.shouldPromoteConsultation
    ? "Because the savings clear the higher-impact threshold, a Credex consultation could help turn the recommendations into an actual vendor and policy cleanup plan."
    : "";

  return `Your audit shows about ${monthlySavings} in monthly savings, or roughly ${annualSavings} annually, with the clearest opportunity around ${topFinding.tool.toLowerCase()}. The strongest next move is to ${topFinding.recommendation.toLowerCase()}, which is supported by the current seat mix and public pricing baseline rather than guesswork. Start there, then work through the remaining lower-friction recommendations in order of savings so you can reduce spend without disrupting the team’s day-to-day workflow. ${consultationSentence}`.trim();
}

function normalizeSummaryText(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

function isQuotaError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    ("status" in error ? (error as { status?: number }).status === 429 : false)
  );
}

export async function generatePersonalizedSummary(
  input: SpendInput,
  result: AuditResult,
): Promise<SummaryResult> {
  if (!getOptionalEnv("OPENAI_API_KEY")) {
    return {
      summary: buildFallbackSummary(input, result),
      source: "fallback",
      reason: "missing_api_key",
    };
  }

  try {
    const client = getOpenAIClient();
    let timeoutHandle: ReturnType<typeof globalThis.setTimeout> | undefined;
    const response = await Promise.race([
      client.responses.create({
        model: SUMMARY_MODEL,
        reasoning: {
          effort: "low",
        },
        max_output_tokens: 180,
        input: buildSummaryPrompt(input, result),
      }),
      new Promise<never>((_, reject) => {
        timeoutHandle = globalThis.setTimeout(
          () => reject(new Error("summary_timeout")),
          SUMMARY_TIMEOUT_MS,
        );
      }),
    ]).finally(() => {
      if (timeoutHandle) {
        globalThis.clearTimeout(timeoutHandle);
      }
    });

    const text = normalizeSummaryText(response.output_text ?? "");

    if (text.length < 50 || text.length > 1000) {
      return {
        summary: buildFallbackSummary(input, result),
        source: "fallback",
        reason: "invalid_response",
      };
    }

    return {
      summary: text,
      source: "ai",
      reason: "ok",
    };
  } catch (error) {
    if (error instanceof Error && error.message === "summary_timeout") {
      return {
        summary: buildFallbackSummary(input, result),
        source: "fallback",
        reason: "timeout",
      };
    }

    if (error instanceof OpenAI.APIError && isQuotaError(error)) {
      return {
        summary: buildFallbackSummary(input, result),
        source: "fallback",
        reason: "quota_exceeded",
      };
    }

    return {
      summary: buildFallbackSummary(input, result),
      source: "fallback",
      reason: "api_error",
    };
  }
}
