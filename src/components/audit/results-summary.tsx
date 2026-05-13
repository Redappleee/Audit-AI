import { BadgeDollarSign, BriefcaseBusiness, Layers3, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SpendSnapshot } from "@/lib/types";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

type ResultsSummaryProps = {
  snapshot: SpendSnapshot;
  isPreparing: boolean;
  preparedAt: string | null;
};

export function ResultsSummary({
  snapshot,
  isPreparing,
  preparedAt,
}: ResultsSummaryProps) {
  return (
    <div className="space-y-4 lg:sticky lg:top-8">
      <Card className="border-foreground/10 bg-[linear-gradient(160deg,rgba(23,38,42,0.98),rgba(42,58,63,0.94))] text-white shadow-[0_24px_90px_-50px_rgba(23,38,42,0.7)]">
        <CardHeader>
          <p className="text-xs uppercase tracking-[0.24em] text-white/60">Live spend snapshot</p>
          <CardTitle className="mt-2 text-3xl font-semibold tracking-tight">
            {formatCurrency(snapshot.totalMonthlySpend)}
            <span className="ml-2 text-base font-medium text-white/60">/ month</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <div className="rounded-md bg-white/10 p-4">
            <div className="flex items-center gap-2 text-white/65">
              <Layers3 className="h-4 w-4" />
              Active vendors
            </div>
            <p className="mt-2 text-2xl font-semibold">{snapshot.activeTools.length}</p>
          </div>
          <div className="rounded-md bg-white/10 p-4">
            <div className="flex items-center gap-2 text-white/65">
              <Users className="h-4 w-4" />
              Configured seats
            </div>
            <p className="mt-2 text-2xl font-semibold">{snapshot.totalConfiguredSeats}</p>
          </div>
          <div className="rounded-md bg-white/10 p-4">
            <div className="flex items-center gap-2 text-white/65">
              <BriefcaseBusiness className="h-4 w-4" />
              Primary use case
            </div>
            <p className="mt-2 text-2xl font-semibold capitalize">{snapshot.primaryUseCase}</p>
          </div>
          <div className="rounded-md bg-white/10 p-4">
            <div className="flex items-center gap-2 text-white/65">
              <BadgeDollarSign className="h-4 w-4" />
              Annualized spend
            </div>
            <p className="mt-2 text-2xl font-semibold">{formatCurrency(snapshot.totalAnnualSpend)}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/85 shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl">Configured tools</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {snapshot.activeTools.length === 0 ? (
            <p className="text-sm leading-7 text-muted-foreground">
              Enable at least one tool to prepare an audit-ready spend profile.
            </p>
          ) : (
            snapshot.activeTools.map((tool) => (
              <div
                key={tool.tool}
                className="flex items-center justify-between rounded-md border border-border bg-secondary/45 px-4 py-3"
              >
                <div>
                  <p className="font-medium">{tool.label}</p>
                  <p className="text-sm text-muted-foreground">
                    {tool.plan} plan, {tool.seats} seat{tool.seats === 1 ? "" : "s"}
                  </p>
                </div>
                <p className="font-semibold">{formatCurrency(tool.monthlySpend)}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm leading-7 text-muted-foreground">
        {isPreparing
          ? "Preparing your validated spend profile for the deterministic audit engine."
          : preparedAt
            ? `Spend profile validated and saved locally. Last prepared ${preparedAt}.`
            : "Your form auto-saves locally as you work, so you can come back without losing the stack configuration."}
      </div>
    </div>
  );
}
