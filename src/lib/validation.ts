import { z } from "zod";

const useCases = ["coding", "writing", "data", "research", "mixed"] as const;
const tools = [
  "cursor",
  "github-copilot",
  "claude",
  "chatgpt",
  "anthropic-api",
  "openai-api",
  "gemini",
  "windsurf",
] as const;

export const spendInputSchema = z.object({
  teamSize: z.number().int().min(1).max(100000),
  primaryUseCase: z.enum(useCases),
  tools: z
    .array(
      z.object({
        tool: z.enum(tools),
        plan: z.string().trim().min(1).max(64),
        monthlySpend: z.number().min(0).max(1000000),
        seats: z.number().int().min(1).max(100000),
      }),
    )
    .min(1),
});

export const createAuditRequestSchema = z.object({
  input: spendInputSchema,
});

export const createLeadRequestSchema = z.object({
  auditPublicId: z.string().trim().min(6).max(64),
  email: z.string().trim().email(),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  role: z.string().trim().max(120).optional().or(z.literal("")),
  teamSize: z.number().int().min(1).max(100000).nullable().optional(),
  website: z.string().max(2048).optional().or(z.literal("")),
});

export const createSummaryRequestSchema = z
  .object({
    auditPublicId: z.string().trim().min(6).max(64).optional(),
    input: spendInputSchema.optional(),
    result: z
      .object({
        tools: z.array(
          z.object({
            toolLabel: z.string(),
            tool: z.enum(tools),
            plan: z.string(),
            planLabel: z.string(),
            badge: z.enum(["keep", "downgrade", "consolidate", "credits", "review"]),
            currentSpend: z.number(),
            recommendation: z.string(),
            monthlySavings: z.number(),
            annualSavings: z.number(),
            reasoning: z.string(),
          }),
        ),
        totalMonthlySavings: z.number(),
        totalAnnualSavings: z.number(),
        confidenceScore: z.number(),
        efficientSetup: z.boolean(),
        shouldPromoteConsultation: z.boolean(),
        statusMessage: z.string(),
        consultationMessage: z.string().nullable(),
      })
      .optional(),
  })
  .refine((value) => value.auditPublicId || (value.input && value.result), {
    message: "Provide either auditPublicId or input and result.",
  });
