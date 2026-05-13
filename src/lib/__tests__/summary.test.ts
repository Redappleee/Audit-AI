/** @jest-environment node */

import "openai/shims/node";
import { generatePersonalizedSummary, buildFallbackSummary } from "@/lib/summary";

jest.mock("@/lib/openai", () => ({
  getOpenAIClient: jest.fn(),
}));

const { getOpenAIClient } = jest.requireMock("@/lib/openai") as {
  getOpenAIClient: jest.Mock;
};

const baseInput = {
  teamSize: 6,
  primaryUseCase: "coding" as const,
  tools: [
    {
      tool: "cursor" as const,
      plan: "business",
      monthlySpend: 240,
      seats: 6,
    },
  ],
};

const baseResult = {
  tools: [
    {
      toolLabel: "Cursor",
      tool: "cursor" as const,
      plan: "business",
      planLabel: "Business",
      badge: "consolidate" as const,
      currentSpend: 240,
      recommendation: "Trim overlapping coding seats",
      monthlySavings: 160,
      annualSavings: 1920,
      reasoning:
        "Your stack shows multiple coding assistants covering nearly the full team.",
    },
  ],
  totalMonthlySavings: 160,
  totalAnnualSavings: 1920,
  confidenceScore: 88,
  efficientSetup: false,
  shouldPromoteConsultation: false,
  statusMessage: "There is a credible optimization path without assuming unrealistic savings.",
  consultationMessage: null,
};

describe("buildFallbackSummary", () => {
  it("uses honest efficiency language for low-savings audits", () => {
    const summary = buildFallbackSummary(baseInput, {
      ...baseResult,
      tools: [],
      totalMonthlySavings: 40,
      totalAnnualSavings: 480,
      efficientSetup: true,
      statusMessage: "Your setup is already efficient.",
    });

    expect(summary).toContain("already looks efficient");
    expect(summary).toContain("$40");
  });
});

describe("generatePersonalizedSummary", () => {
  const originalApiKey = process.env.OPENAI_API_KEY;

  afterEach(() => {
    getOpenAIClient.mockReset();
    if (originalApiKey === undefined) {
      delete process.env.OPENAI_API_KEY;
    } else {
      process.env.OPENAI_API_KEY = originalApiKey;
    }
  });

  it("falls back when the OpenAI API key is missing", async () => {
    delete process.env.OPENAI_API_KEY;

    const result = await generatePersonalizedSummary(baseInput, baseResult);

    expect(result.source).toBe("fallback");
    expect(result.reason).toBe("missing_api_key");
    expect(result.summary).toContain("$160");
  });

  it("returns AI output when the response is valid", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    getOpenAIClient.mockReturnValue({
      responses: {
        create: jest.fn().mockResolvedValue({
          output_text:
            "You can likely reclaim around $160 per month by consolidating overlapping coding seats and tightening how the team uses Cursor across the engineering workflow.",
        }),
      },
    });

    const result = await generatePersonalizedSummary(baseInput, baseResult);

    expect(result.source).toBe("ai");
    expect(result.reason).toBe("ok");
    expect(result.summary).toContain("$160");
  });

  it("falls back when the model returns an invalid short response", async () => {
    process.env.OPENAI_API_KEY = "test-key";
    getOpenAIClient.mockReturnValue({
      responses: {
        create: jest.fn().mockResolvedValue({
          output_text: "Too short.",
        }),
      },
    });

    const result = await generatePersonalizedSummary(baseInput, baseResult);

    expect(result.source).toBe("fallback");
    expect(result.reason).toBe("invalid_response");
  });
});
