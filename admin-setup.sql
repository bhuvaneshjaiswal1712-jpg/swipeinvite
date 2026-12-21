-- =========================================================
-- SwipeInvite admin (team) access
-- Run once in Supabase → SQL Editor, after supabase-setup.sql.
-- Only emails in public.admins can use the admin dashboard
-- (admin.html). Customers keep seeing only their own invites.
-- To add a team member later:
--   insert into public.admins(email) values ('name@gmail.com');
-- =========================================================

create table if not exists public.admins (
  email     text primary key,
  added_at  timestamptz not null default now()
);
alter table public.admins enable row level security;   -- no policies: nobody can read this list from the website
insert into public.admins(email) values ('bhuvaneshjaiswal1712@gmail.com') on conflict do nothing;

-- Is the signed-in person on the team?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins a where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', '')))
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Everything the dashboard shows, in one call (team only)
create or replace function public.admin_overview()
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then
    raise exception 'Team access only' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'invites', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.created_at desc) from (
        select i.id, i.template, i.data, i.payment, i.created_at, i.updated_at,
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

-- Remove an invite (team only)
create or replace function public.admin_delete_invite(p_id text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Team access only' using errcode = '42501'; end if;
  delete from public.invites where id = p_id;
end $$;
revoke all on function public.admin_delete_invite(text) from public, anon;
grant execute on function public.admin_delete_invite(text) to authenticated;

-- Remove a customer's draft (team only)
create or replace function public.admin_delete_draft(p_user uuid, p_template text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Team access only' using errcode = '42501'; end if;
  delete from public.drafts where user_id = p_user and template = p_template;
end $$;
revoke all on function public.admin_delete_draft(uuid, text) from public, anon;
grant execute on function public.admin_delete_draft(uuid, text) to authenticated;

-- Views and RSVPs for every invite (team only)
create or replace function public.admin_invite_stats()
returns table (invite_id text, views bigint, rsvps bigint, last_view timestamptz)
language sql stable security definer set search_path = public as $$
  select e.invite_id,
         count(*) filter (where e.kind = 'view'),
         count(*) filter (where e.kind = 'rsvp'),
         max(e.created_at) filter (where e.kind = 'view')
  from invite_events e where public.is_admin() group by e.invite_id
$$;
revoke all on function public.admin_invite_stats() from public, anon;
grant execute on function public.admin_invite_stats() to authenticated;
