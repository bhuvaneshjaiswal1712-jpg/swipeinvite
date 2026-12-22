-- =========================================================
-- SwipeInvite: Site editor (Team dashboard → Edit site)
-- Supabase → SQL Editor → Run. Safe to run again.
-- Everyone can READ the site settings (the website needs them).
-- Only admins can SAVE them, and every save is kept for Undo.
-- =========================================================

create table if not exists public.site_content (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz not null default now(),
  updated_by  text
);
alter table public.site_content enable row level security;
drop policy if exists "site content is public" on public.site_content;
create policy "site content is public" on public.site_content for select using (true);
grant select on public.site_content to anon, authenticated;
revoke insert, update, delete on public.site_content from anon, authenticated;

create table if not exists public.site_content_history (
  id          bigserial primary key,
  key         text not null,
  value       jsonb not null,
  saved_at    timestamptz not null default now(),
  saved_by    text
);
alter table public.site_content_history enable row level security;   -- no policies: admins read it through the function below

-- Save (admins only). Also keeps a copy for Undo, and applies the free-changes number to new invites.
create or replace function public.admin_set_content(p_key text, p_value jsonb)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare who text := coalesce(auth.jwt() ->> 'email', 'team'); n int;
begin
  if not public.is_admin() then raise exception 'Team access only' using errcode = '42501'; end if;
  if p_key !~ '^[a-z_]{2,30}$' or p_value is null or length(p_value::text) > 200000 then raise exception 'Bad content'; end if;
  insert into site_content (key, value, updated_at, updated_by) values (p_key, p_value, now(), who)
    on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = who;
  insert into site_content_history (key, value, saved_by) values (p_key, p_value, who);
  -- keep the last 60 saves
  delete from site_content_history where key = p_key and id not in (select id from site_content_history where key = p_key order by id desc limit 60);
  if p_key = 'site' and (p_value ->> 'free_edits') ~ '^[0-9]{1,2}$' then
    n := greatest(0, (p_value ->> 'free_edits')::int);
    execute format('alter table public.invites alter column edits_allowed set default %s', n);
  end if;
  return now();
end $$;
revoke all on function public.admin_set_content(text, jsonb) from public, anon;
grant execute on function public.admin_set_content(text, jsonb) to authenticated;

create or replace function public.admin_content_history(p_key text default 'site')
returns table (id bigint, saved_at timestamptz, saved_by text, value jsonb)
language sql stable security definer set search_path = public as $$
  select h.id, h.saved_at, h.saved_by, h.value from site_content_history h
  where public.is_admin() and h.key = p_key order by h.id desc limit 30
$$;
revoke all on function public.admin_content_history(text) from public, anon;
grant execute on function public.admin_content_history(text) to authenticated;
