import { NextResponse } from "next/server";
import { getPublicAuditRecord, updateAuditSummary } from "@/lib/reports";
import { buildFallbackSummary, generatePersonalizedSummary } from "@/lib/summary";
import { createSummaryRequestSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = createSummaryRequestSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid summary payload.",
          issues: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    if (parsed.data.auditPublicId) {
      const record = await getPublicAuditRecord(parsed.data.auditPublicId);

      if (!record) {
        return NextResponse.json({ error: "Audit not found." }, { status: 404 });
      }

      const summary = await generatePersonalizedSummary(record.input, record.result);

      if (summary.summary) {
        try {
          await updateAuditSummary(parsed.data.auditPublicId, summary.summary);
        } catch {
          // Keep summary delivery successful even if persistence fails.
        }
      }

      return NextResponse.json(summary);
    }

    const input = parsed.data.input;
    const result = parsed.data.result;

    if (!input || !result) {
      return NextResponse.json(
        {
          summary: buildFallbackSummary(
            {
              teamSize: 0,
              primaryUseCase: "mixed",
              tools: [],
            },
            {
              tools: [],
              totalMonthlySavings: 0,
              totalAnnualSavings: 0,
              confidenceScore: 0,
              efficientSetup: true,
              shouldPromoteConsultation: false,
              statusMessage: "Your setup is already efficient.",
              consultationMessage: null,
            },
          ),
          source: "fallback",
          reason: "invalid_response",
        },
        { status: 200 },
      );
    }

    const summary = await generatePersonalizedSummary(input, result);
    return NextResponse.json(summary);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to generate summary.",
      },
      { status: 500 },
    );
  }
}
