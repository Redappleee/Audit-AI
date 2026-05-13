import { BadgeCheck, Coins, ScrollText, Users } from "lucide-react";

const trustItems = [
  {
    title: "Built for budget accountability",
    body: "Founder and engineering-lead friendly recommendations that translate directly into budget conversations.",
    icon: Coins,
  },
  {
    title: "No black-box savings math",
    body: "The audit engine is deterministic, modular, and designed to stay financially defensible.",
    icon: BadgeCheck,
  },
  {
    title: "Pricing transparency baked in",
    body: "Every pricing rule maps back to public vendor pricing data and a verification trail.",
    icon: ScrollText,
  },
  {
    title: "Designed for quick team sharing",
    body: "Public report views, compact summaries, and screenshots that make the outcome easy to circulate.",
    icon: Users,
  },
];

export function TrustIndicators() {
  return (
    <section className="border-b border-border/70 py-16">
      <div className="container">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-primary">
            Why teams trust the output
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Made for startup operators who need savings they can actually defend.
          </h2>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {trustItems.map(({ title, body, icon: Icon }) => (
            <div
              key={title}
              className="rounded-lg border border-border bg-white/80 p-6 shadow-sm backdrop-blur"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
