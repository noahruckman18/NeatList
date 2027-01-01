-- ============================================================================
-- NEATLIST PWA — SUPABASE POSTGRESQL SCHEMA & ROW-LEVEL SECURITY (RLS)
-- Engineered by NTB Development (NTB Enterprises LLC)
-- Safe to re-run anytime in Supabase Dashboard -> SQL Editor.
-- ============================================================================

create table if not exists public.user_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_workspaces enable row level security;

drop policy if exists "Users can view their own workspace" on public.user_workspaces;
create policy "Users can view their own workspace"
  on public.user_workspaces for select using (auth.uid() = user_id);

drop policy if exists "Users can insert their own workspace" on public.user_workspaces;
create policy "Users can insert their own workspace"
  on public.user_workspaces for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update their own workspace" on public.user_workspaces;
create policy "Users can update their own workspace"
  on public.user_workspaces for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Shared sitewide Community Recipe Book
create table if not exists public.community_recipes (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references auth.users(id) on delete set null,
  author_label text not null default 'NeatList Member',
  title text not null,
  meal_type text not null default 'Dinner',
  prep_minutes integer not null default 15,
  cook_minutes integer not null default 20,
  servings integer not null default 4,
  estimated_cost numeric(10,2) not null default 0,
  ingredients jsonb not null default '[]'::jsonb,
  instructions jsonb not null default '[]'::jsonb,
  source_url text default '',
  tags jsonb not null default '[]'::jsonb,
  likes_count integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.community_recipes enable row level security;

drop policy if exists "Anyone can read community recipes" on public.community_recipes;
create policy "Anyone can read community recipes"
  on public.community_recipes for select using (true);

drop policy if exists "Authenticated users can share recipes" on public.community_recipes;
create policy "Authenticated users can share recipes"
  on public.community_recipes for insert with check (auth.uid() = author_id);

drop policy if exists "Authors can delete their own shared recipes" on public.community_recipes;
create policy "Authors can delete their own shared recipes"
  on public.community_recipes for delete using (auth.uid() = author_id);

-- Explicit table grants required by Supabase PostgREST roles
grant usage on schema public to anon, authenticated;
grant select on public.community_recipes to anon, authenticated;
grant insert, delete on public.community_recipes to authenticated;


-- Cache USDA ingredient lookups so common items never burn rate limits
create table if not exists public.ingredient_nutrition_cache (
  query text primary key,
  food_nutrients jsonb not null,
  updated_at timestamptz default now()
);


-- Admin helper locked to owner account (noahtboa@gmail.com)
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select auth.uid() = '25d9f287-48e1-4e41-8f95-8ef2c2225cb9'::uuid;
$$;

drop policy if exists "Admin can view all workspaces" on public.user_workspaces;
create policy "Admin can view all workspaces"
  on public.user_workspaces for select using (public.is_admin());

drop policy if exists "Admin can update all workspaces" on public.user_workspaces;
create policy "Admin can update all workspaces"
  on public.user_workspaces for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Authors and admin can update community recipes" on public.community_recipes;
create policy "Authors and admin can update community recipes"
  on public.community_recipes for update
  using (auth.uid() = author_id or public.is_admin())
  with check (auth.uid() = author_id or public.is_admin());

drop policy if exists "Authors can delete their own shared recipes" on public.community_recipes;
drop policy if exists "Authors and admin can delete community recipes" on public.community_recipes;
create policy "Authors and admin can delete community recipes"
  on public.community_recipes for delete
  using (auth.uid() = author_id or public.is_admin());

grant update on public.community_recipes to authenticated;
