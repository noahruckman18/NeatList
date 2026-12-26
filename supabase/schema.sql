-- ============================================================================
-- NEATLIST PWA v5 — SUPABASE POSTGRESQL SCHEMA & ROW-LEVEL SECURITY (RLS)
-- Engineered by NTB Development (NTB Enterprises LLC)
-- Paste and run this once in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

create table if not exists public.user_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_workspaces enable row level security;

create policy "Users can view their own workspace"
  on public.user_workspaces
  for select
  using (auth.uid() = user_id);

create policy "Users can insert their own workspace"
  on public.user_workspaces
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own workspace"
  on public.user_workspaces
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
