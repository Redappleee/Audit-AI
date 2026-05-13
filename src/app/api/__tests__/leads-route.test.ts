/** @jest-environment node */

jest.mock("@/lib/reports", () => ({
  getPublicAuditRecord: jest.fn(),
  insertLead: jest.fn(),
  isSupabaseConfigured: jest.fn(),
}));

jest.mock("@/lib/email", () => ({
  sendLeadConfirmationEmail: jest.fn(),
}));

import { POST } from "@/app/api/leads/route";

const { getPublicAuditRecord, insertLead, isSupabaseConfigured } = jest.requireMock(
  "@/lib/reports",
) as {
  getPublicAuditRecord: jest.Mock;
  insertLead: jest.Mock;
  isSupabaseConfigured: jest.Mock;
};

const { sendLeadConfirmationEmail } = jest.requireMock("@/lib/email") as {
  sendLeadConfirmationEmail: jest.Mock;
};

describe("POST /api/leads", () => {
  afterEach(() => {
    getPublicAuditRecord.mockReset();
    insertLead.mockReset();
    isSupabaseConfigured.mockReset();
    sendLeadConfirmationEmail.mockReset();
  });

  it("accepts honeypot submissions without storing a lead", async () => {
    const request = new Request("http://localhost/api/leads", {
      method: "POST",
      body: JSON.stringify({
        auditPublicId: "audit_123456",
        email: "bot@example.com",
        website: "https://spam.example.com",
      }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(202);
    expect(json.success).toBe(true);
    expect(insertLead).not.toHaveBeenCalled();
  });

  it("returns 503 when Supabase is not configured", async () => {
    isSupabaseConfigured.mockReturnValue(false);

    const request = new Request("http://localhost/api/leads", {
      method: "POST",
      body: JSON.stringify({
        auditPublicId: "audit_123456",
        email: "founder@example.com",
      }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(503);
    expect(json.error).toContain("Supabase is not configured");
  });

  it("stores a lead and sends confirmation when the backend is configured", async () => {
    isSupabaseConfigured.mockReturnValue(true);
    getPublicAuditRecord.mockResolvedValue({
      publicId: "audit_123456",
      publicUrl: "http://localhost:3000/reports/audit_123456",
      input: {
        teamSize: 8,
        primaryUseCase: "coding",
        tools: [],
      },
      result: {
        tools: [],
        totalMonthlySavings: 600,
        totalAnnualSavings: 7200,
        confidenceScore: 90,
        efficientSetup: false,
        shouldPromoteConsultation: true,
        statusMessage: "There is enough recoverable spend here to justify a Credex consultation.",
        consultationMessage:
          "Credex can help turn the highest-impact savings into a vendor negotiation and policy cleanup plan.",
      },
      aiSummary: null,
      createdAt: "2026-05-13T00:00:00.000Z",
    });
    sendLeadConfirmationEmail.mockResolvedValue({ sent: true });

    const request = new Request("http://localhost/api/leads", {
      method: "POST",
      body: JSON.stringify({
        auditPublicId: "audit_123456",
        email: "founder@example.com",
        company: "AuditAI",
        role: "Founder",
        teamSize: 8,
      }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.emailSent).toBe(true);
    expect(insertLead).toHaveBeenCalled();
    expect(sendLeadConfirmationEmail).toHaveBeenCalled();
  });
});
