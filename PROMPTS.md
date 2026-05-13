# PROMPTS

## Exact prompt

```text
You are writing a concise AI spend audit summary for a startup founder or engineering manager.

Write one paragraph of about 90 to 120 words.
Use an actionable, confident, founder-friendly tone.
Base the summary only on the deterministic audit data provided below.
Do not invent vendor features, savings, or usage patterns.
Do not mention confidence score numerically unless it helps decision-making.
Do not use bullet points, markdown, headings, or JSON.
If savings are below $100/month, be honest that the setup is already efficient.
If savings exceed $500/month, mention that a Credex consultation could help operationalize the savings.

Audit input:
{normalized spend input JSON}

Audit result:
{deterministic audit result JSON with top findings}
```

## Rationale

- The summary must never compete with the deterministic engine, so the prompt explicitly frames the model as a writer, not an analyst.
- Word count is constrained to keep the output founder-readable and screenshot-friendly.
- The prompt forbids invented savings and speculative usage claims to preserve financial defensibility.
- The threshold guidance aligns the language with product rules already enforced in code.

## Failed prompt experiments

### 1. Open-ended “summarize this audit”

Problem:
The model tended to restate numbers without offering a clear next move, which made the result feel generic.

### 2. Aggressive sales-oriented prompt

Problem:
The model over-pushed consultation language even on efficient setups, which conflicted with the product’s honesty requirement.

### 3. Long-form strategy memo prompt

Problem:
The model produced bloated output that looked more like a consultant note than an in-product summary.
