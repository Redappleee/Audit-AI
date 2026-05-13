/** @jest-environment node */

jest.mock("@/lib/reports", () => ({
  createAuditRecord: jest.fn(),
}));

import { POST } from "@/app/api/audits/route";

const { createAuditRecord } = jest.requireMock("@/lib/reports") as {
  createAuditRecord: jest.Mock;
};

describe("POST /api/audits", () => {
  afterEach(() => {
    createAuditRecord.mockReset();
  });

  it("returns 400 for an invalid audit payload", async () => {
    const request = new Request("http://localhost/api/audits", {
      method: "POST",
      body: JSON.stringify({ input: { teamSize: 0 } }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error).toBe("Invalid audit payload.");
  });

  it("returns 201 with the created audit payload", async () => {
    createAuditRecord.mockResolvedValue({
      saved: true,
      publicId: "audit_123",
      publicUrl: "http://localhost:3000/reports/audit_123",
      result: {
        tools: [],
        totalMonthlySavings: 0,
        totalAnnualSavings: 0,
        confidenceScore: 95,
        efficientSetup: true,
        shouldPromoteConsultation: false,
        statusMessage: "Your setup is already efficient.",
        consultationMessage: null,
      },
    });

    const request = new Request("http://localhost/api/audits", {
      method: "POST",
      body: JSON.stringify({
        input: {
          teamSize: 3,
          primaryUseCase: "coding",
          tools: [
            {
              tool: "cursor",
              plan: "pro",
              monthlySpend: 20,
              seats: 1,
            },
          ],
        },
      }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(201);
    expect(json.saved).toBe(true);
    expect(createAuditRecord).toHaveBeenCalled();
  });
});
