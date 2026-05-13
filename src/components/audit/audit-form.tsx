"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Sparkles } from "lucide-react";
import { startTransition, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuditResultsPreview } from "@/components/audit/audit-results-preview";
import { ResultsSummary } from "@/components/audit/results-summary";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { runAudit } from "@/lib/audit-engine";
import { buildFallbackSummary } from "@/lib/summary";
import { TOOL_CATALOG, getPlanLabel, getToolLabel } from "@/lib/tool-catalog";
import type { AuditResult, SpendInput, SpendSnapshot } from "@/lib/types";

const STORAGE_KEY = "auditai-spend-form-v1";

const useCases = ["coding", "writing", "data", "research", "mixed"] as const;

const formSchema = z
  .object({
    teamSize: z.string().trim().min(1, "Enter total team size."),
    primaryUseCase: z.enum(useCases),
    tools: z.array(
      z.object({
        tool: z.string(),
        enabled: z.boolean(),
        plan: z.string(),
        monthlySpend: z.string(),
        seats: z.string(),
      }),
    ),
  })
  .superRefine((value, ctx) => {
    const parsedTeamSize = Number(value.teamSize);

    if (!Number.isInteger(parsedTeamSize) || parsedTeamSize < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["teamSize"],
        message: "Team size must be a whole number greater than zero.",
      });
    }

    const enabledTools = value.tools.filter((tool) => tool.enabled);

    if (enabledTools.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["tools"],
        message: "Select at least one tool to audit.",
      });
    }

    value.tools.forEach((tool, index) => {
      if (!tool.enabled) {
        return;
      }

      const monthlySpend = Number(tool.monthlySpend);
      const seats = Number(tool.seats);

      if (!tool.plan) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tools", index, "plan"],
          message: "Choose a plan.",
        });
      }

      if (Number.isNaN(monthlySpend) || monthlySpend < 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tools", index, "monthlySpend"],
          message: "Monthly spend must be zero or greater.",
        });
      }

      if (!Number.isInteger(seats) || seats < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tools", index, "seats"],
          message: "Seats must be a whole number of at least 1.",
        });
      }

      if (Number.isInteger(parsedTeamSize) && parsedTeamSize > 0 && seats > parsedTeamSize) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tools", index, "seats"],
          message: "Seats cannot exceed total team size.",
        });
      }
    });
  });

type SpendFormValues = z.infer<typeof formSchema>;

function createDefaultValues(): SpendFormValues {
  return {
    teamSize: "",
    primaryUseCase: "coding",
    tools: TOOL_CATALOG.map((entry) => ({
      tool: entry.tool,
      enabled: false,
      plan: entry.plans[0]?.value ?? "",
      monthlySpend: "",
      seats: "1",
    })),
  };
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function buildSnapshot(values: SpendFormValues): SpendSnapshot {
  const activeTools = values.tools
    .filter((tool) => tool.enabled)
    .map((tool) => ({
      tool: tool.tool as SpendInput["tools"][number]["tool"],
      label: getToolLabel(tool.tool as SpendInput["tools"][number]["tool"]),
      plan: getPlanLabel(tool.tool as SpendInput["tools"][number]["tool"], tool.plan),
      monthlySpend: Number(tool.monthlySpend) || 0,
      seats: Number(tool.seats) || 0,
    }));

  const totalMonthlySpend = activeTools.reduce((sum, tool) => sum + tool.monthlySpend, 0);
  const totalConfiguredSeats = activeTools.reduce((sum, tool) => sum + tool.seats, 0);

  return {
    teamSize: Number(values.teamSize) || 0,
    primaryUseCase: values.primaryUseCase,
    activeTools,
    totalMonthlySpend,
    totalAnnualSpend: totalMonthlySpend * 12,
    totalConfiguredSeats,
  };
}

function toSpendInput(values: SpendFormValues): SpendInput {
  return {
    teamSize: Number(values.teamSize),
    primaryUseCase: values.primaryUseCase,
    tools: values.tools
      .filter((tool) => tool.enabled)
      .map((tool) => ({
        tool: tool.tool as SpendInput["tools"][number]["tool"],
        plan: tool.plan,
        monthlySpend: Number(tool.monthlySpend),
        seats: Number(tool.seats),
      })),
  };
}

export function AuditForm() {
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [auditPublicId, setAuditPublicId] = useState<string | null>(null);
  const [auditPublicUrl, setAuditPublicUrl] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [summarySource, setSummarySource] = useState<"ai" | "fallback" | null>(null);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [hasHydrated, setHasHydrated] = useState(false);
  const [persistenceError, setPersistenceError] = useState<string | null>(null);
  const [preparedAt, setPreparedAt] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
    watch,
  } = useForm<SpendFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: createDefaultValues(),
  });

  const watchedValues = watch();
  const normalizedValues: SpendFormValues = {
    teamSize: watchedValues.teamSize ?? "",
    primaryUseCase: watchedValues.primaryUseCase ?? "coding",
    tools: watchedValues.tools ?? createDefaultValues().tools,
  };
  const snapshot = buildSnapshot(normalizedValues);
  const toolsError =
    !Array.isArray(errors.tools) && typeof errors.tools?.message === "string"
      ? errors.tools.message
      : undefined;

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        reset({
          ...createDefaultValues(),
          ...JSON.parse(stored),
        });
      } else {
        reset(createDefaultValues());
      }
      setHasHydrated(true);
    } catch {
      setHasHydrated(true);
      setPersistenceError("We could not restore your saved draft. You can keep editing normally.");
    }
  }, [reset]);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(watchedValues));
      setPersistenceError(null);
    } catch {
      setPersistenceError("Local draft saving is unavailable in this browser session.");
    }
  }, [hasHydrated, watchedValues]);

  async function onSubmit(values: SpendFormValues) {
    setIsPreparing(true);
    const normalized = toSpendInput(values);
    const localResult = runAudit(normalized);

    try {
      const response = await fetch("/api/audits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          input: normalized,
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        saved?: boolean;
        publicId?: string | null;
        publicUrl?: string | null;
        result?: AuditResult;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Failed to prepare audit.");
      }

      const resolvedResult = payload.result ?? localResult;
      const summaryResponse = await fetch("/api/summaries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          payload.publicId
            ? {
                auditPublicId: payload.publicId,
              }
            : {
                input: normalized,
                result: resolvedResult,
              },
        ),
      });

      const summaryPayload = (await summaryResponse.json()) as {
        summary?: string;
        source?: "ai" | "fallback";
      };

      startTransition(() => {
        setAuditResult(resolvedResult);
        setAuditPublicId(payload.publicId ?? null);
        setAuditPublicUrl(payload.publicUrl ?? null);
        setSummary(summaryPayload.summary ?? buildFallbackSummary(normalized, resolvedResult));
        setSummarySource(summaryPayload.source ?? "fallback");
        setSubmitMessage(
          payload.saved
            ? "Audit saved to Supabase and share link generated."
            : "Audit prepared locally. Configure Supabase to persist public report links.",
        );
        setPreparedAt(
          new Intl.DateTimeFormat("en-US", {
            dateStyle: "medium",
            timeStyle: "short",
          }).format(new Date()),
        );
        setIsPreparing(false);
      });
    } catch (error) {
      startTransition(() => {
        setAuditResult(localResult);
        setAuditPublicId(null);
        setAuditPublicUrl(null);
        setSummary(buildFallbackSummary(normalized, localResult));
        setSummarySource("fallback");
        setSubmitMessage(
          error instanceof Error
            ? `${error.message} Showing a local preview instead.`
            : "Audit preview is available locally, but the backend save step failed.",
        );
        setPreparedAt(
          new Intl.DateTimeFormat("en-US", {
            dateStyle: "medium",
            timeStyle: "short",
          }).format(new Date()),
        );
        setIsPreparing(false);
      });
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.95fr)] lg:items-start">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Card className="bg-white/85 shadow-sm">
            <CardHeader className="space-y-3">
              <div className="inline-flex w-fit items-center gap-2 rounded-full bg-secondary px-3 py-1 text-sm text-muted-foreground">
                <Sparkles className="h-4 w-4 text-primary" />
                Intake your current stack
              </div>
              <CardTitle className="text-3xl font-semibold tracking-tight text-balance">
                Tell AuditAI how your team currently pays for AI.
              </CardTitle>
              <p className="max-w-2xl text-sm leading-7 text-muted-foreground">
                We save the draft locally, validate each entry, and prepare a spend profile
                that the deterministic audit engine can evaluate next.
              </p>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="teamSize" className="text-sm font-medium">
                    Total team size
                  </label>
                  <Input
                    id="teamSize"
                    inputMode="numeric"
                    placeholder="12"
                    {...register("teamSize")}
                  />
                  {errors.teamSize ? (
                    <p className="text-sm text-destructive">{errors.teamSize.message}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Used to sanity-check seat counts across each tool.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="primaryUseCase" className="text-sm font-medium">
                    Primary use case
                  </label>
                  <select
                    id="primaryUseCase"
                    className="flex h-11 w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-foreground shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring"
                    {...register("primaryUseCase")}
                  >
                    {useCases.map((useCase) => (
                      <option key={useCase} value={useCase}>
                        {useCase[0].toUpperCase() + useCase.slice(1)}
                      </option>
                    ))}
                  </select>
                  <p className="text-sm text-muted-foreground">
                    Shapes later recommendations around coding, writing, analysis, or mixed work.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight">Tools in use</h2>
                    <p className="text-sm text-muted-foreground">
                      Enable only the vendors your team is actually paying for today.
                    </p>
                  </div>
                  <div className="rounded-full border border-border bg-secondary/50 px-3 py-1 text-sm text-muted-foreground">
                    {snapshot.activeTools.length} active
                  </div>
                </div>

                {TOOL_CATALOG.map((entry, index) => {
                  const fieldError = errors.tools?.[index];
                  const isEnabled = watchedValues.tools?.[index]?.enabled;

                  return (
                    <section
                      key={entry.tool}
                      className={`rounded-lg border p-5 transition-colors ${
                        isEnabled
                          ? "border-primary/30 bg-white shadow-sm"
                          : "border-border bg-secondary/35"
                      }`}
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="max-w-xl">
                          <label className="flex items-center gap-3 text-base font-semibold tracking-tight">
                            <input
                              type="checkbox"
                              className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                              {...register(`tools.${index}.enabled` as const)}
                            />
                            <span>{entry.label}</span>
                          </label>
                          <p className="mt-2 text-sm leading-7 text-muted-foreground">
                            {entry.strapline}
                          </p>
                        </div>
                        <div className="rounded-full bg-secondary px-3 py-1 text-sm text-muted-foreground">
                          {entry.plans.length} plan{entry.plans.length === 1 ? "" : "s"}
                        </div>
                      </div>

                      <div className="mt-5 grid gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                          <label className="text-sm font-medium" htmlFor={`${entry.tool}-plan`}>
                            Selected plan
                          </label>
                          <select
                            id={`${entry.tool}-plan`}
                            disabled={!isEnabled}
                            className="flex h-11 w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-foreground shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:bg-muted"
                            {...register(`tools.${index}.plan` as const)}
                          >
                            {entry.plans.map((plan) => (
                              <option key={plan.value} value={plan.value}>
                                {plan.label}
                              </option>
                            ))}
                          </select>
                          {fieldError?.plan ? (
                            <p className="text-sm text-destructive">{fieldError.plan.message}</p>
                          ) : null}
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium" htmlFor={`${entry.tool}-spend`}>
                            Monthly spend
                          </label>
                          <Input
                            id={`${entry.tool}-spend`}
                            disabled={!isEnabled}
                            inputMode="decimal"
                            placeholder="0"
                            {...register(`tools.${index}.monthlySpend` as const)}
                          />
                          {fieldError?.monthlySpend ? (
                            <p className="text-sm text-destructive">
                              {fieldError.monthlySpend.message}
                            </p>
                          ) : (
                            <p className="text-sm text-muted-foreground">
                              Enter actual current monthly spend in USD.
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium" htmlFor={`${entry.tool}-seats`}>
                            Number of seats
                          </label>
                          <Input
                            id={`${entry.tool}-seats`}
                            disabled={!isEnabled}
                            inputMode="numeric"
                            placeholder="1"
                            {...register(`tools.${index}.seats` as const)}
                          />
                          {fieldError?.seats ? (
                            <p className="text-sm text-destructive">{fieldError.seats.message}</p>
                          ) : (
                            <p className="text-sm text-muted-foreground">
                              Seat count for this plan or subscription footprint.
                            </p>
                          )}
                        </div>
                      </div>
                    </section>
                  );
                })}

                {toolsError ? <p className="text-sm text-destructive">{toolsError}</p> : null}
              </div>

              <div className="flex flex-col gap-4 rounded-lg border border-primary/15 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Current modeled spend</p>
                  <p className="mt-1 text-2xl font-semibold tracking-tight">
                    {formatCurrency(snapshot.totalMonthlySpend)}
                    <span className="ml-2 text-sm font-medium text-muted-foreground">
                      per month
                    </span>
                  </p>
                </div>
                <Button
                  type="submit"
                  size="lg"
                  className="h-12 px-6 text-base"
                  disabled={isSubmitting}
                >
                  {isSubmitting || isPreparing ? (
                    <>
                      <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                      Preparing audit input
                    </>
                  ) : (
                    "Prepare audit"
                  )}
                </Button>
              </div>

              {persistenceError ? (
                <p className="text-sm text-destructive">{persistenceError}</p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Draft saved in localStorage under <code>{STORAGE_KEY}</code>.
                </p>
              )}
              {submitMessage ? <p className="text-sm text-muted-foreground">{submitMessage}</p> : null}
            </CardContent>
          </Card>
        </form>

        <ResultsSummary snapshot={snapshot} isPreparing={isPreparing} preparedAt={preparedAt} />
      </div>

      {auditResult ? (
        <AuditResultsPreview
          result={auditResult}
          publicId={auditPublicId}
          publicUrl={auditPublicUrl}
          defaultTeamSize={snapshot.teamSize}
          summary={summary}
          summarySource={summarySource}
        />
      ) : null}
    </div>
  );
}
