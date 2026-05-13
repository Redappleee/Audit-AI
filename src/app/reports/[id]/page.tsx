import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuditResultsPreview } from "@/components/audit/audit-results-preview";
import { getPublicAuditRecord, isSupabaseConfigured } from "@/lib/reports";
import { buildFallbackSummary } from "@/lib/summary";

type ReportPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function generateMetadata({
  params,
}: ReportPageProps): Promise<Metadata> {
  const { id } = await params;
  const record = await getPublicAuditRecord(id);

  if (!record) {
    return {
      title: "Audit Report",
      description: "Public AI spend audit report.",
    };
  }

  return {
    title: `Audit Report • ${record.result.totalMonthlySavings.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    })}/mo savings`,
    description: record.result.statusMessage,
    openGraph: {
      title: "AuditAI public report",
      description: record.result.statusMessage,
      type: "website",
      url: record.publicUrl,
    },
    twitter: {
      card: "summary_large_image",
      title: "AuditAI public report",
      description: record.result.statusMessage,
    },
  };
}

export default async function ReportPage({ params }: ReportPageProps) {
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    return (
      <main className="container py-10">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
          Public report
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Backend not configured</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Supabase needs to be configured before public report pages can be served.
        </p>
      </main>
    );
  }

  const record = await getPublicAuditRecord(id);

  if (!record) {
    notFound();
  }

  return (
    <main className="py-10 sm:py-14">
      <section className="container">
        <div className="max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-primary">
            Public report
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Audit savings report ready to share.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
            This public view includes tool-level savings insights and strips private lead details.
          </p>
        </div>
      </section>

      <section className="container mt-10">
        <AuditResultsPreview
          result={record.result}
          publicId={record.publicId}
          publicUrl={record.publicUrl}
          defaultTeamSize={record.input.teamSize}
          summary={record.aiSummary ?? buildFallbackSummary(record.input, record.result)}
          summarySource={record.aiSummary ? "ai" : "fallback"}
        />
      </section>
    </main>
  );
}
