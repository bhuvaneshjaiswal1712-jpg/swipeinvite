-- =========================================================
-- SwipeInvite database setup (Supabase → SQL Editor → paste → Run)
-- Creates: invites (paid invites with their link id) and drafts
-- (each signed-in customer's work in progress), with row security so
-- customers only see their own, and guests can open one invite by link.
-- =========================================================

create table if not exists public.invites (
  id          text primary key,
  template    text not null,
  data        jsonb not null default '{}'::jsonb,
  payment     jsonb,
  owner       uuid references auth.users(id) on delete set null default auth.uid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.invites enable row level security;

drop policy if exists "owner reads own invites" on public.invites;
create policy "owner reads own invites" on public.invites
  for select using (auth.uid() = owner);

drop policy if exists "create invites" on public.invites;
create policy "create invites" on public.invites
  for insert with check (owner is null or owner = auth.uid());

drop policy if exists "owner updates own invites" on public.invites;
create policy "owner updates own invites" on public.invites
  for update using (auth.uid() = owner) with check (auth.uid() = owner);

-- Guests open an invite by its link id only (they can't list everyone's invites)
create or replace function public.get_invite(p_id text)
returns table (template text, data jsonb)
language sql stable security definer set search_path = public as $$
  select i.template, i.data from public.invites i where i.id = p_id
$$;
revoke all on function public.get_invite(text) from public;
grant execute on function public.get_invite(text) to anon, authenticated;

create table if not exists public.drafts (
  user_id     uuid not null references auth.users(id) on delete cascade default auth.uid(),
  template    text not null,
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now(),
  primary key (user_id, template)
);
alter table public.drafts enable row level security;

drop policy if exists "own drafts" on public.drafts;
create policy "own drafts" on public.drafts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Let the website reach these tables (row security above still decides what each person sees)
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.invites to anon, authenticated;
grant select, insert, update, delete on public.drafts to authenticated;
