"use client";

import { Check, Copy, ExternalLink } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type ShareCardProps = {
  publicId: string;
  publicUrl: string;
};

export function ShareCard({ publicId, publicUrl }: ShareCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="rounded-lg border border-border bg-white/85 p-6 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-[0.24em] text-primary">
        Shareable report
      </p>
      <p className="mt-3 text-lg font-semibold tracking-tight">Public URL generated</p>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">
        Anyone with this link can view the savings breakdown. Lead details stay separate.
      </p>
      <div className="mt-4 rounded-md border border-border bg-secondary/40 p-3">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Report ID</p>
        <p className="mt-2 font-mono text-sm">{publicId}</p>
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Button type="button" onClick={handleCopy} className="sm:flex-1">
          {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
          {copied ? "Copied" : "Copy link"}
        </Button>
        <Button asChild type="button" variant="outline" className="sm:flex-1">
          <a href={publicUrl} target="_blank" rel="noreferrer">
            <ExternalLink className="mr-2 h-4 w-4" />
            Open report
          </a>
        </Button>
      </div>
    </div>
  );
}
