import Link from "next/link";
import { ArrowRight, BadgeDollarSign, LineChart, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const proofPills = [
  "Deterministic audit logic",
  "Vendor-cited pricing baseline",
  "Shareable public reports",
];

const sampleFindings = [
  { label: "Duplicate seat overlap", value: "$420/mo" },
  { label: "Plan downgrade path", value: "$180/mo" },
  { label: "Credit buying advantage", value: "$260/mo" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/70">
      <div className="absolute inset-0 bg-mesh" />
      <div className="absolute inset-0 bg-grid opacity-50" />
      <div className="container relative py-8 sm:py-10">
        <div className="mb-10 flex items-center justify-between">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            AuditAI
          </Link>
          <Button asChild size="sm">
            <Link href="/audit">Run an audit</Link>
          </Button>
        </div>

        <div className="grid gap-12 pb-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pb-16">
          <div className="animate-[rise-in_700ms_ease-out]">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white/80 px-3 py-1 text-sm text-muted-foreground shadow-sm backdrop-blur">
              <Sparkles className="h-4 w-4 text-accent" />
              Turn AI spend into a board-ready savings plan
            </div>
            <h1 className="mt-6 max-w-4xl text-5xl font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Find the wasted AI budget hiding in your tool stack.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground sm:text-xl">
              AuditAI gives founders and engineering managers an instant, defensible
              review of seats, plans, and direct API usage across the modern AI stack.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 px-6 text-base">
                <Link href="/audit">
                  Start free audit
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 border-foreground/10 bg-white/70 px-6 text-base"
              >
                <Link href="#faq">See how it works</Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {proofPills.map((pill) => (
                <div
                  key={pill}
                  className="rounded-full border border-border bg-white/75 px-3 py-1 text-sm text-muted-foreground shadow-sm"
                >
                  {pill}
                </div>
              ))}
            </div>
          </div>

          <div className="animate-[float-y_6s_ease-in-out_infinite]">
            <div className="overflow-hidden rounded-lg border border-foreground/8 bg-[linear-gradient(160deg,rgba(23,38,42,0.98),rgba(42,58,63,0.94))] shadow-[0_28px_100px_-42px_rgba(23,38,42,0.68)]">
              <div className="border-b border-white/10 px-6 py-5 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-white/60">
                      Example snapshot
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold">Series A engineering team</h2>
                  </div>
                  <div className="rounded-full bg-white/10 px-3 py-1 text-sm text-white/80">
                    17 seats
                  </div>
                </div>
              </div>
              <div className="grid gap-4 px-6 py-6 text-white sm:grid-cols-3">
                <div className="rounded-md bg-white/8 p-4">
                  <BadgeDollarSign className="h-5 w-5 text-[#7ef0c1]" />
                  <p className="mt-4 text-sm text-white/70">Current monthly AI spend</p>
                  <p className="mt-1 text-3xl font-semibold">$3,860</p>
                </div>
                <div className="rounded-md bg-white/8 p-4">
                  <LineChart className="h-5 w-5 text-[#ffbf75]" />
                  <p className="mt-4 text-sm text-white/70">Actionable savings</p>
                  <p className="mt-1 text-3xl font-semibold">$860</p>
                </div>
                <div className="rounded-md bg-white/8 p-4">
                  <ShieldCheck className="h-5 w-5 text-[#d6f7ff]" />
                  <p className="mt-4 text-sm text-white/70">Confidence score</p>
                  <p className="mt-1 text-3xl font-semibold">92%</p>
                </div>
              </div>
              <div className="space-y-3 px-6 pb-6">
                {sampleFindings.map((finding) => (
                  <div
                    key={finding.label}
                    className="flex items-center justify-between rounded-md border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/80"
                  >
                    <span>{finding.label}</span>
                    <span className="font-semibold text-[#7ef0c1]">{finding.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
