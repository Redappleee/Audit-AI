import { ArrowUpRight, BadgeCheck, CircleDollarSign, ShieldCheck } from "lucide-react";
import { LeadCaptureForm } from "@/components/lead/lead-capture-form";
import { ShareCard } from "@/components/report/share-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AuditResult } from "@/lib/types";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function getBadgeStyle(badge: AuditResult["tools"][number]["badge"]) {
  if (badge === "consolidate") {
    return "bg-accent text-accent-foreground";
  }

  if (badge === "downgrade" || badge === "credits") {
    return "bg-primary text-primary-foreground";
  }

  if (badge === "review") {
    return "bg-secondary text-foreground";
  }

  return "bg-muted text-muted-foreground";
}

function getBadgeLabel(badge: AuditResult["tools"][number]["badge"]) {
  if (badge === "consolidate") {
    return "Consolidate";
  }

  if (badge === "downgrade") {
    return "Downgrade";
  }

  if (badge === "credits") {
    return "Batch pricing";
  }

  if (badge === "review") {
    return "Rate review";
  }

  return "Keep";
}

type AuditResultsPreviewProps = {
  result: AuditResult;
  publicId?: string | null;
  publicUrl?: string | null;
  defaultTeamSize?: number;
  summary?: string | null;
  summarySource?: "ai" | "fallback" | null;
};

export function AuditResultsPreview({
  result,
  publicId,
  publicUrl,
  defaultTeamSize = 0,
  summary,
  summarySource,
}: AuditResultsPreviewProps) {
  return (
    <section className="space-y-6">
      <Card className="overflow-hidden border-foreground/10 bg-[linear-gradient(150deg,rgba(23,38,42,0.98),rgba(42,58,63,0.94))] text-white shadow-[0_24px_90px_-50px_rgba(23,38,42,0.7)]">
        <CardContent className="grid gap-6 p-6 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-white/60">Monthly savings</p>
            <p className="mt-3 text-4xl font-semibold tracking-tight">
              {formatCurrency(result.totalMonthlySavings)}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-white/60">Annual savings</p>
            <p className="mt-3 text-4xl font-semibold tracking-tight">
              {formatCurrency(result.totalAnnualSavings)}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-white/60">Confidence score</p>
            <p className="mt-3 text-4xl font-semibold tracking-tight">{result.confidenceScore}%</p>
          </div>
          <div className="rounded-lg bg-white/10 p-4">
            <div className="flex items-center gap-2 text-white/70">
              <ShieldCheck className="h-4 w-4" />
              Audit summary
            </div>
            <p className="mt-3 text-sm leading-7 text-white/80">{result.statusMessage}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
        <div className="space-y-4">
          {result.tools.map((tool) => (
            <Card key={`${tool.tool}-${tool.plan}`} className="bg-white/85 shadow-sm">
              <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-xl">{tool.toolLabel}</CardTitle>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${getBadgeStyle(
                        tool.badge,
                      )}`}
                    >
                      {getBadgeLabel(tool.badge)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{tool.planLabel} plan</p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-sm text-muted-foreground">Current spend</p>
                  <p className="mt-1 text-xl font-semibold">{formatCurrency(tool.currentSpend)}</p>
                </div>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px] md:items-start">
                <div>
                  <p className="text-base font-semibold tracking-tight">{tool.recommendation}</p>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">{tool.reasoning}</p>
                </div>
                <div className="rounded-lg border border-border bg-secondary/45 p-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CircleDollarSign className="h-4 w-4" />
                    Estimated savings
                  </div>
                  <p className="mt-3 text-2xl font-semibold">
                    {formatCurrency(tool.monthlySavings)}
                    <span className="ml-1 text-sm font-medium text-muted-foreground">/ mo</span>
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {formatCurrency(tool.annualSavings)} annually
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-4">
          {summary ? (
            <Card className="bg-white/85 shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl">Personalized summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm leading-7 text-muted-foreground">
                {summarySource === "fallback" ? (
                  <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Deterministic fallback
                  </div>
                ) : null}
                <p>{summary}</p>
              </CardContent>
            </Card>
          ) : null}

          <Card className="bg-white/85 shadow-sm">
            <CardHeader>
              <CardTitle className="text-xl">Credex fit</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-7 text-muted-foreground">
              {result.shouldPromoteConsultation ? (
                <>
                  <div className="inline-flex items-center gap-2 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    High-savings account
                  </div>
                  <p>{result.consultationMessage}</p>
                </>
              ) : (
                <>
                  <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    No forced upsell
                  </div>
                  <p>
                    This account does not clear the high-savings threshold for a consultation CTA.
                    The honest message is that the current setup is already relatively tight.
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          {publicId && publicUrl ? (
            <>
              <ShareCard publicId={publicId} publicUrl={publicUrl} />
              <LeadCaptureForm
                auditPublicId={publicId}
                defaultTeamSize={defaultTeamSize}
                shouldPromoteConsultation={result.shouldPromoteConsultation}
              />
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
