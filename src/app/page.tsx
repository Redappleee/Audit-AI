import Link from "next/link";
import { ArrowRight, BarChart3, CalendarSync, SearchCheck } from "lucide-react";
import { Faq } from "@/components/landing/faq";
import { Hero } from "@/components/landing/hero";
import { TrustIndicators } from "@/components/landing/trust-indicators";
import { Button } from "@/components/ui/button";

const workflow = [
  {
    title: "Map every paid AI surface",
    body: "Capture IDE subscriptions, assistant seats, and direct API usage in one structured workflow.",
    icon: SearchCheck,
  },
  {
    title: "Run a deterministic savings review",
    body: "AuditAI flags plan mismatches, unused seat slack, and retail-vs-credit opportunities without making up savings.",
    icon: BarChart3,
  },
  {
    title: "Share the outcome with your team",
    body: "Turn the result into a public, screenshot-ready report that can drive a CFO, founder, or eng leadership discussion.",
    icon: CalendarSync,
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Hero />

      <section className="border-b border-border/70 py-16 sm:py-20">
        <div className="container">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-primary">
              Workflow
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Purpose-built for founders and engineering managers trying to tame AI sprawl.
            </h2>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {workflow.map(({ title, body, icon: Icon }) => (
              <div key={title} className="rounded-lg border border-border bg-white/80 p-6 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="mt-5 text-xl font-semibold tracking-tight">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <TrustIndicators />
      <Faq />

      <section className="pb-20">
        <div className="container">
          <div className="overflow-hidden rounded-lg border border-foreground/10 bg-[linear-gradient(140deg,rgba(23,38,42,0.98),rgba(42,58,63,0.94))] px-6 py-10 text-white shadow-[0_24px_90px_-50px_rgba(23,38,42,0.7)] sm:px-10">
            <p className="text-sm uppercase tracking-[0.24em] text-white/60">Ready to quantify it</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Get a founder-ready view of wasted AI spend in a few minutes.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-8 text-white/72">
              Start with the spend form, generate the initial profile, and move into
              deterministic optimization recommendations next.
            </p>
            <div className="mt-8">
              <Button asChild size="lg" className="h-12 bg-white px-6 text-base text-foreground hover:bg-white/90">
                <Link href="/audit">
                  Open audit workspace
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
