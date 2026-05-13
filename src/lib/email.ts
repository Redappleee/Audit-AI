import { getOptionalEnv } from "@/lib/env";
import { getResendClient } from "@/lib/resend";
import type { PublicAuditRecord } from "@/lib/reports";
import { buildFallbackSummary } from "@/lib/summary";

type LeadConfirmationPayload = {
  email: string;
  audit: PublicAuditRecord;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function isResendConfigured() {
  return Boolean(getOptionalEnv("RESEND_API_KEY") && getOptionalEnv("RESEND_FROM_EMAIL"));
}

export async function sendLeadConfirmationEmail({
  email,
  audit,
}: LeadConfirmationPayload) {
  if (!isResendConfigured()) {
    return { sent: false };
  }

  const resend = getResendClient();
  const from = getOptionalEnv("RESEND_FROM_EMAIL");

  if (!from) {
    return { sent: false };
  }

  const summary = audit.aiSummary ?? buildFallbackSummary(audit.input, audit.result);

  await resend.emails.send({
    from,
    to: email,
    subject: `Your AuditAI report is ready: ${formatCurrency(audit.result.totalMonthlySavings)} in monthly savings`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #1f2937;">
        <h1 style="font-size: 24px; margin-bottom: 12px;">Your AuditAI report is ready</h1>
        <p style="font-size: 16px; line-height: 1.6; margin-bottom: 16px;">
          We captured your audit and saved a public share link for your team.
        </p>
        <div style="padding: 16px; border: 1px solid #e5e7eb; border-radius: 12px; margin-bottom: 20px;">
          <p style="margin: 0 0 8px 0;"><strong>Monthly savings:</strong> ${formatCurrency(
            audit.result.totalMonthlySavings,
          )}</p>
          <p style="margin: 0 0 8px 0;"><strong>Annual savings:</strong> ${formatCurrency(
            audit.result.totalAnnualSavings,
          )}</p>
          <p style="margin: 0;"><strong>Confidence score:</strong> ${audit.result.confidenceScore}%</p>
        </div>
        <p style="font-size: 16px; line-height: 1.6; margin-bottom: 16px;">
          ${audit.result.statusMessage}
        </p>
        <p style="font-size: 16px; line-height: 1.6; margin-bottom: 16px;">
          ${summary}
        </p>
        ${
          audit.result.shouldPromoteConsultation && audit.result.consultationMessage
            ? `<p style="font-size: 16px; line-height: 1.6; margin-bottom: 16px;">${audit.result.consultationMessage}</p>`
            : ""
        }
        <p style="margin-bottom: 24px;">
          <a href="${audit.publicUrl}" style="display: inline-block; background: #117a65; color: white; padding: 12px 18px; border-radius: 10px; text-decoration: none;">
            Open your public audit report
          </a>
        </p>
        <p style="font-size: 14px; color: #6b7280;">
          This link contains audit savings data only. It does not expose your private lead details.
        </p>
      </div>
    `,
  });

  return { sent: true };
}
