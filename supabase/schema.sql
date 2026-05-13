create extension if not exists pgcrypto;

create table if not exists public.audits (
  id uuid primary key default gen_random_uuid(),
  public_id text unique not null,
  input jsonb not null,
  result jsonb not null,
  ai_summary text,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  audit_public_id text references public.audits(public_id) on delete cascade,
  email text not null,
  company text,
  role text,
  team_size integer,
  created_at timestamptz not null default now()
);

create index if not exists audits_public_id_idx on public.audits(public_id);
create index if not exists audits_created_at_idx on public.audits(created_at desc);
create index if not exists leads_audit_public_id_idx on public.leads(audit_public_id);
