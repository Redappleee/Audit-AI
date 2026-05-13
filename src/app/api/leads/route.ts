import { NextResponse } from "next/server";
import { sendLeadConfirmationEmail } from "@/lib/email";
import { getPublicAuditRecord, insertLead, isSupabaseConfigured } from "@/lib/reports";
import { createLeadRequestSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = createLeadRequestSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid lead payload.",
          issues: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    if (parsed.data.website) {
      return NextResponse.json({ success: true, emailSent: false }, { status: 202 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase is not configured for lead capture yet." },
        { status: 503 },
      );
    }

    const audit = await getPublicAuditRecord(parsed.data.auditPublicId);

    if (!audit) {
      return NextResponse.json({ error: "Audit not found." }, { status: 404 });
    }

    await insertLead({
      auditPublicId: parsed.data.auditPublicId,
      email: parsed.data.email,
      company: parsed.data.company,
      role: parsed.data.role,
      teamSize: parsed.data.teamSize,
    });

    let emailSent = false;

    try {
      const emailResult = await sendLeadConfirmationEmail({
        email: parsed.data.email,
        audit,
      });
      emailSent = emailResult.sent;
    } catch {
      emailSent = false;
    }

    return NextResponse.json({
      success: true,
      emailSent,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to capture lead.",
      },
      { status: 500 },
    );
  }
}
