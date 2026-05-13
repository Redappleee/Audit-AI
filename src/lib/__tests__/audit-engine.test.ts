import { runAudit } from "@/lib/audit-engine";

describe("runAudit", () => {
  it("detects same-vendor downgrade opportunities", () => {
    const result = runAudit({
      teamSize: 1,
      primaryUseCase: "coding",
      tools: [
        {
          tool: "github-copilot",
          plan: "business",
          monthlySpend: 19,
          seats: 1,
        },
      ],
    });

    expect(result.tools[0]?.recommendation).toContain("Copilot Individual");
    expect(result.totalMonthlySavings).toBe(9);
    expect(result.totalAnnualSavings).toBe(108);
  });

  it("marks low-savings setups as already efficient", () => {
    const result = runAudit({
      teamSize: 2,
      primaryUseCase: "mixed",
      tools: [
        {
          tool: "chatgpt",
          plan: "plus",
          monthlySpend: 20,
          seats: 1,
        },
        {
          tool: "cursor",
          plan: "pro",
          monthlySpend: 20,
          seats: 1,
        },
      ],
    });

    expect(result.totalMonthlySavings).toBe(0);
    expect(result.efficientSetup).toBe(true);
    expect(result.statusMessage).toBe("Your setup is already efficient.");
  });

  it("detects overlapping coding-assistant coverage", () => {
    const result = runAudit({
      teamSize: 6,
      primaryUseCase: "coding",
      tools: [
        {
          tool: "cursor",
          plan: "business",
          monthlySpend: 240,
          seats: 6,
        },
        {
          tool: "github-copilot",
          plan: "business",
          monthlySpend: 114,
          seats: 6,
        },
      ],
    });

    expect(result.tools[0]?.badge).toBe("consolidate");
    expect(result.tools[0]?.tool).toBe("cursor");
    expect(result.tools[0]?.monthlySavings).toBe(160);
  });

  it("applies conservative API batch savings for direct usage", () => {
    const result = runAudit({
      teamSize: 10,
      primaryUseCase: "data",
      tools: [
        {
          tool: "openai-api",
          plan: "api-direct",
          monthlySpend: 2000,
          seats: 1,
        },
      ],
    });

    expect(result.tools[0]?.badge).toBe("credits");
    expect(result.tools[0]?.monthlySavings).toBe(250);
    expect(result.tools[0]?.annualSavings).toBe(3000);
  });

  it("surfaces consultation when deterministic savings clear the threshold", () => {
    const result = runAudit({
      teamSize: 18,
      primaryUseCase: "coding",
      tools: [
        {
          tool: "cursor",
          plan: "business",
          monthlySpend: 720,
          seats: 18,
        },
        {
          tool: "github-copilot",
          plan: "business",
          monthlySpend: 342,
          seats: 18,
        },
      ],
    });

    expect(result.totalMonthlySavings).toBeGreaterThan(500);
    expect(result.shouldPromoteConsultation).toBe(true);
    expect(result.consultationMessage).toContain("Credex");
  });
});
