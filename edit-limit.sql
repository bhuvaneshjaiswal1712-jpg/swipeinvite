-- =========================================================
-- SwipeInvite: 3 free changes per invite after it goes live
-- (Supabase → SQL Editor → Run). Safe to run again.
-- One "change" = one press of "Update my link" (any number of edits at once).
-- The team can allow more from the dashboard (admin_add_edits).
-- =========================================================

alter table public.invites add column if not exists edit_count integer not null default 0;
alter table public.invites add column if not exists edits_allowed integer not null default 3;

create or replace function public.invites_guard()
returns trigger language plpgsql set search_path = public as $$
declare r text := coalesce(auth.role(), '');
begin
  -- the team (SQL editor, payment function, admins) is never limited
  if r not in ('anon', 'authenticated') or public.is_admin() then return new; end if;

  -- customers can only change their wording/details, nothing else on the row
  new.id := old.id; new.template := old.template; new.owner := old.owner;
  new.payment := old.payment; new.edit_key := old.edit_key;
  new.edits_allowed := old.edits_allowed; new.edit_count := old.edit_count;
  new.created_at := old.created_at;

  if new.data is distinct from old.data then
    if old.edit_count >= old.edits_allowed then
      raise exception 'EDIT_LIMIT: all % free changes used', old.edits_allowed using errcode = 'P0001';
    end if;
    new.edit_count := old.edit_count + 1;
  end if;
  return new;
end $$;

drop trigger if exists invites_guard on public.invites;
create trigger invites_guard before update on public.invites
  for each row execute function public.invites_guard();

-- Team: give an invite more changes
create or replace function public.admin_add_edits(p_id text, p_n integer default 3)
returns integer language plpgsql security definer set search_path = public as $$
declare v integer;
begin
  if not public.is_admin() then raise exception 'Team access only' using errcode = '42501'; end if;
  update invites set edits_allowed = edits_allowed + greatest(1, least(p_n, 50)) where id = p_id
  returning edits_allowed - edit_count into v;
  return v;
end $$;
revoke all on function public.admin_add_edits(text, integer) from public, anon;
grant execute on function public.admin_add_edits(text, integer) to authenticated;

-- the team dashboard shows changes used per invite
create or replace function public.admin_overview()
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then
    raise exception 'Team access only' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'invites', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.created_at desc) from (
        select i.id, i.template, i.data, i.payment, i.created_at, i.updated_at, i.edit_count, i.edits_allowed,
               u.email, u.raw_user_meta_data ->> 'full_name' as customer
        from public.invites i left join auth.users u on u.id = i.owner) x), '[]'::jsonb),
    'drafts', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.updated_at desc) from (
        select d.user_id, d.template, d.data, d.updated_at,
               u.email, u.raw_user_meta_data ->> 'full_name' as customer
        from public.drafts d left join auth.users u on u.id = d.user_id) x), '[]'::jsonb),
    'customers', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.created_at desc) from (
        select u.id, u.email, u.raw_user_meta_data ->> 'full_name' as name,
               u.raw_user_meta_data ->> 'avatar_url' as avatar, u.created_at, u.last_sign_in_at,
               (select count(*) from public.invites i where i.owner = u.id) as invites,
               (select count(*) from public.drafts d where d.user_id = u.id) as drafts
        from auth.users u) x), '[]'::jsonb)
  );
end $$;
revoke all on function public.admin_overview() from public, anon;
grant execute on function public.admin_overview() to authenticated;
