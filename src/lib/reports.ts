import { runAudit } from "@/lib/audit-engine";
import { getOptionalEnv } from "@/lib/env";
import { getSupabaseServiceClient } from "@/lib/supabase/server";
import type { AuditResult, SpendInput } from "@/lib/types";

type AuditRow = {
  public_id: string;
  input: SpendInput;
  result: AuditResult;
  ai_summary: string | null;
  created_at: string;
};

export type PublicAuditRecord = {
  publicId: string;
  input: SpendInput;
  result: AuditResult;
  aiSummary: string | null;
  createdAt: string;
  publicUrl: string;
};

export type LeadInsertPayload = {
  auditPublicId: string;
  email: string;
  company?: string;
  role?: string;
  teamSize?: number | null;
};

export type CreatedAuditPayload = {
  saved: boolean;
  publicId: string | null;
  publicUrl: string | null;
  result: AuditResult;
};

function createPublicId() {
  return `audit_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;
}

export function isSupabaseConfigured() {
  return Boolean(
    getOptionalEnv("NEXT_PUBLIC_SUPABASE_URL") &&
      getOptionalEnv("SUPABASE_SERVICE_ROLE_KEY"),
  );
}

export function getAppUrl() {
  return getOptionalEnv("NEXT_PUBLIC_APP_URL") ?? "http://localhost:3000";
}

export function getPublicReportUrl(publicId: string) {
  return `${getAppUrl()}/reports/${publicId}`;
}

function toPublicAuditRecord(row: AuditRow): PublicAuditRecord {
  return {
    publicId: row.public_id,
    input: row.input,
    result: row.result,
    aiSummary: row.ai_summary,
    createdAt: row.created_at,
    publicUrl: getPublicReportUrl(row.public_id),
  };
}

export async function createAuditRecord(input: SpendInput): Promise<CreatedAuditPayload> {
  const result = runAudit(input);

  if (!isSupabaseConfigured()) {
    return {
      saved: false,
      publicId: null,
      publicUrl: null,
      result,
    };
  }

  const publicId = createPublicId();
  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase
    .from("audits")
    .insert({
      public_id: publicId,
      input,
      result,
    })
    .select("public_id, input, result, ai_summary, created_at")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Failed to persist audit.");
  }

  const record = toPublicAuditRecord(data as AuditRow);

  return {
    saved: true,
    publicId: record.publicId,
    publicUrl: record.publicUrl,
    result: record.result,
  };
}

export async function getPublicAuditRecord(publicId: string) {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase
    .from("audits")
    .select("public_id, input, result, ai_summary, created_at")
    .eq("public_id", publicId)
    .single();

  if (error || !data) {
    return null;
  }

  return toPublicAuditRecord(data as AuditRow);
}

export async function insertLead(payload: LeadInsertPayload) {
  const supabase = getSupabaseServiceClient();
  const { error } = await supabase.from("leads").insert({
    audit_public_id: payload.auditPublicId,
    email: payload.email,
    company: payload.company || null,
    role: payload.role || null,
    team_size: payload.teamSize ?? null,
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function updateAuditSummary(publicId: string, summary: string) {
  if (!isSupabaseConfigured()) {
    return;
  }

  const supabase = getSupabaseServiceClient();
  const { error } = await supabase
    .from("audits")
    .update({
      ai_summary: summary,
    })
    .eq("public_id", publicId);

  if (error) {
    throw new Error(error.message);
  }
}
