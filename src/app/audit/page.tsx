import { AuditForm } from "@/components/audit/audit-form";

export default function AuditPage() {
  return (
    <main className="py-10 sm:py-14">
      <section className="container">
        <div className="max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-primary">
            Audit workspace
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Build the exact spend profile your team is operating with today.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
            Enter seats, plans, and monthly spend across every paid AI surface. We
            validate the setup, keep your progress locally, and prepare the stack for
            the deterministic savings audit.
          </p>
        </div>
      </section>

      <section className="container mt-10">
        <AuditForm />
      </section>
    </main>
  );
}
