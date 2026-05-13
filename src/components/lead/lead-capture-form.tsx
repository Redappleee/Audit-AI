"use client";

import { LoaderCircle, MailCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type LeadCaptureFormProps = {
  auditPublicId: string;
  defaultTeamSize: number;
  shouldPromoteConsultation: boolean;
};

export function LeadCaptureForm({
  auditPublicId,
  defaultTeamSize,
  shouldPromoteConsultation,
}: LeadCaptureFormProps) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [teamSize, setTeamSize] = useState(defaultTeamSize > 0 ? String(defaultTeamSize) : "");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState(
    "Get the report in your inbox and make it easy to share internally.",
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setMessage("Saving your lead and sending confirmation.");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          auditPublicId,
          email,
          company,
          role,
          teamSize: teamSize ? Number(teamSize) : null,
          website,
        }),
      });

      const data = (await response.json()) as { error?: string; emailSent?: boolean };

      if (!response.ok) {
        throw new Error(data.error ?? "Lead capture failed.");
      }

      setStatus("success");
      setMessage(
        data.emailSent
          ? "Confirmation sent. Your audit link is now ready for inbox forwarding and internal sharing."
          : "Lead captured. Email delivery is not configured in this environment yet.",
      );
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Lead capture failed.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-border bg-white/85 p-6 shadow-sm"
    >
      <div className="flex items-center gap-2 text-primary">
        <MailCheck className="h-4 w-4" />
        <p className="text-xs font-medium uppercase tracking-[0.24em]">Lead capture</p>
      </div>
      <p className="mt-3 text-lg font-semibold tracking-tight">
        {shouldPromoteConsultation ? "Book the follow-up conversation" : "Send this report to yourself"}
      </p>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">{message}</p>

      <div className="mt-4 space-y-3">
        <Input
          type="email"
          required
          placeholder="you@company.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Input
          placeholder="Company (optional)"
          value={company}
          onChange={(event) => setCompany(event.target.value)}
        />
        <Input
          placeholder="Role (optional)"
          value={role}
          onChange={(event) => setRole(event.target.value)}
        />
        <Input
          inputMode="numeric"
          placeholder="Team size (optional)"
          value={teamSize}
          onChange={(event) => setTeamSize(event.target.value)}
        />
        <input
          aria-hidden="true"
          autoComplete="off"
          className="hidden"
          tabIndex={-1}
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      <Button type="submit" className="mt-4 w-full" disabled={status === "submitting"}>
        {status === "submitting" ? (
          <>
            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
            Saving lead
          </>
        ) : shouldPromoteConsultation ? (
          "Get audit + Credex follow-up"
        ) : (
          "Email me this audit"
        )}
      </Button>
    </form>
  );
}
