const items = [
  {
    question: "How is AuditAI different from a generic AI cost calculator?",
    answer:
      "AuditAI is focused on stack-level optimization. It looks at plan fit, seat usage assumptions, vendor overlap, and public pricing opportunities instead of returning a vague blended estimate.",
  },
  {
    question: "Do you use AI to invent savings opportunities?",
    answer:
      "No. The core audit logic is deterministic and rule-based. AI is reserved for the personalized narrative summary so the financial recommendations stay defensible.",
  },
  {
    question: "Will public report links expose private company details?",
    answer:
      "No. The shared view is designed to strip lead details and sensitive company metadata while preserving the audit breakdown and savings story.",
  },
  {
    question: "Who should use this first?",
    answer:
      "Founders, engineering managers, staff engineers, and finance-minded operators who are seeing AI subscriptions and API usage spread faster than procurement discipline.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="py-16 sm:py-20">
      <div className="container">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-primary">FAQ</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Questions a skeptical buyer will ask before trusting the numbers.
          </h2>
        </div>
        <div className="mt-10 space-y-4">
          {items.map((item) => (
            <details
              key={item.question}
              className="group rounded-lg border border-border bg-white/75 p-6 shadow-sm"
            >
              <summary className="cursor-pointer list-none text-lg font-semibold tracking-tight">
                <div className="flex items-center justify-between gap-4">
                  <span>{item.question}</span>
                  <span className="text-2xl text-muted-foreground transition-transform group-open:rotate-45">
                    +
                  </span>
                </div>
              </summary>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
