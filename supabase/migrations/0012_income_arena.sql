-- Extra Income Arena (2-player head-to-head extra income tracker)
-- Strictly isolates arena_member (friend) accounts from all portfolio/admin tables.
-- Apply in the Supabase SQL Editor or via `supabase db push`.

begin;

-- ---------------------------------------------------------------------------
-- 1. Helper: true only for full portfolio admin/owner accounts (NOT arena_member).
-- Uses server-controlled raw_app_meta_data (`app_metadata` in JWT), never user_metadata.
-- ---------------------------------------------------------------------------
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
set search_path = public, pg_temp
as $$
  select
    (select auth.uid()) is not null
    and coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role'), '') <> 'arena_member';
$$;

-- ---------------------------------------------------------------------------
-- 2. Harden existing portfolio/admin RLS policies so arena_member accounts
-- cannot read private admin tables or write to any portfolio table via REST API.
-- ---------------------------------------------------------------------------
drop policy if exists "authenticated can manage profile" on public.profile;
create policy "admin can manage profile"
  on public.profile for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "authenticated can manage experience" on public.experience;
create policy "admin can manage experience"
  on public.experience for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "authenticated can manage education" on public.education;
create policy "admin can manage education"
  on public.education for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "authenticated can manage certifications" on public.certifications;
create policy "admin can manage certifications"
  on public.certifications for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "authenticated can manage skills" on public.skills;
create policy "admin can manage skills"
  on public.skills for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "authenticated can manage services" on public.services;
create policy "admin can manage services"
  on public.services for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "authenticated can manage projects" on public.projects;
create policy "admin can manage projects"
  on public.projects for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "authenticated can manage blog_posts" on public.blog_posts;
create policy "admin can manage blog_posts"
  on public.blog_posts for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "authenticated can manage testimonials" on public.testimonials;
create policy "admin can manage testimonials"
  on public.testimonials for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

drop policy if exists "authenticated can manage contact_submissions" on public.contact_submissions;
create policy "admin can manage contact_submissions"
  on public.contact_submissions for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'page_views'
  ) then
    execute 'drop policy if exists "authenticated can read page_views" on public.page_views';
    execute 'create policy "admin can read page_views" on public.page_views for select to authenticated using (public.is_portfolio_admin())';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 3. Income Arena tables: arena_profiles + arena_incomes
-- ---------------------------------------------------------------------------
create table if not exists public.arena_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null default 'rival' check (role in ('owner', 'rival')),
  status text not null default 'active' check (status in ('active', 'paused', 'stopped')),
  status_note text,
  yearly_goal numeric(14, 2) not null default 0 check (yearly_goal >= 0),
  currency text not null default 'NGN' check (currency in ('NGN', 'USD', 'GBP', 'EUR')),
  accent_color text not null default '#d6dce6',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists arena_profiles_set_updated_at on public.arena_profiles;
create trigger arena_profiles_set_updated_at
  before update on public.arena_profiles
  for each row execute function public.set_updated_at();

create table if not exists public.arena_incomes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  stream_type text not null,
  amount numeric(14, 2) not null check (amount > 0),
  currency text not null default 'NGN' check (currency in ('NGN', 'USD', 'GBP', 'EUR')),
  earned_at date not null default current_date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists arena_incomes_set_updated_at on public.arena_incomes;
create trigger arena_incomes_set_updated_at
  before update on public.arena_incomes
  for each row execute function public.set_updated_at();

create index if not exists idx_arena_incomes_user_earned
  on public.arena_incomes (user_id, earned_at desc);

create index if not exists idx_arena_incomes_earned
  on public.arena_incomes (earned_at desc);

-- Helper: true for the portfolio owner OR any enrolled arena participant.
create or replace function public.is_arena_participant()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    (select auth.uid()) is not null
    and (
      public.is_portfolio_admin()
      or exists (
        select 1 from public.arena_profiles
        where user_id = (select auth.uid())
      )
    );
$$;

revoke execute on function public.is_arena_participant() from public;
grant execute on function public.is_arena_participant() to authenticated;

-- ---------------------------------------------------------------------------
-- 4. Strict Row-Level Security on arena_profiles & arena_incomes
-- ---------------------------------------------------------------------------
alter table public.arena_profiles enable row level security;
alter table public.arena_incomes enable row level security;

grant select, insert, update, delete on public.arena_profiles to authenticated;
grant select, insert, update, delete on public.arena_incomes to authenticated;

-- arena_profiles: participants can view both competitors; users edit ONLY their own row.
drop policy if exists "arena participants can read profiles" on public.arena_profiles;
create policy "arena participants can read profiles"
  on public.arena_profiles for select
  to authenticated
  using (public.is_arena_participant());

drop policy if exists "arena users can insert own profile" on public.arena_profiles;
create policy "arena users can insert own profile"
  on public.arena_profiles for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    or public.is_portfolio_admin()
  );

drop policy if exists "arena users can update own profile" on public.arena_profiles;
create policy "arena users can update own profile"
  on public.arena_profiles for update
  to authenticated
  using (
    (select auth.uid()) = user_id
    or public.is_portfolio_admin()
  )
  with check (
    (select auth.uid()) = user_id
    or public.is_portfolio_admin()
  );

-- arena_incomes: participants can view all competition entries; users write/delete ONLY their own rows.
drop policy if exists "arena participants can read incomes" on public.arena_incomes;
create policy "arena participants can read incomes"
  on public.arena_incomes for select
  to authenticated
  using (public.is_arena_participant());

drop policy if exists "arena users can insert own incomes" on public.arena_incomes;
create policy "arena users can insert own incomes"
  on public.arena_incomes for insert
  to authenticated
  with check (
    public.is_arena_participant()
    and (select auth.uid()) = user_id
  );

drop policy if exists "arena users can update own incomes" on public.arena_incomes;
create policy "arena users can update own incomes"
  on public.arena_incomes for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "arena users can delete own incomes" on public.arena_incomes;
create policy "arena users can delete own incomes"
  on public.arena_incomes for delete
  to authenticated
  using ((select auth.uid()) = user_id);

commit;
