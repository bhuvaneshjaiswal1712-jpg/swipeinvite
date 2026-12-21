-- =========================================================
-- SwipeInvite: views and RSVPs for each live invite
-- (Supabase → SQL Editor → paste → Run). Safe to run again.
-- Guests' phones record "opened" and "sent an RSVP on WhatsApp".
-- Only the couple who owns the invite (and admins) can read them.
-- =========================================================

create table if not exists public.invite_events (
  id          bigserial primary key,
  invite_id   text not null references public.invites(id) on delete cascade,
  kind        text not null check (kind in ('view', 'rsvp')),
  guest       text,
  message     text,
  created_at  timestamptz not null default now()
);
create index if not exists invite_events_invite on public.invite_events (invite_id, kind);
alter table public.invite_events enable row level security;
-- no table policies: guests write through log_invite_event, couples read through my_invite_stats

create or replace function public.log_invite_event(p_id text, p_kind text, p_guest text default null, p_message text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_kind not in ('view', 'rsvp') then return; end if;
  if not exists (select 1 from invites where id = p_id) then return; end if;
  -- a little flood protection: at most 300 events per invite per hour
  if (select count(*) from invite_events where invite_id = p_id and created_at > now() - interval '1 hour') >= 300 then return; end if;
  insert into invite_events (invite_id, kind, guest, message)
  values (p_id, p_kind, nullif(left(trim(coalesce(p_guest, '')), 60), ''), nullif(left(coalesce(p_message, ''), 1200), ''));
end $$;
revoke all on function public.log_invite_event(text, text, text, text) from public;
grant execute on function public.log_invite_event(text, text, text, text) to anon, authenticated;

-- The signed-in couple: views and RSVPs for each of their invites
create or replace function public.my_invite_stats()
returns table (invite_id text, views bigint, rsvps jsonb)
language sql stable security definer set search_path = public as $$
  select i.id,
         (select count(*) from invite_events e where e.invite_id = i.id and e.kind = 'view'),
         coalesce((select jsonb_agg(jsonb_build_object('guest', e.guest, 'message', e.message, 'at', e.created_at) order by e.created_at desc)
                   from invite_events e where e.invite_id = i.id and e.kind = 'rsvp'), '[]'::jsonb)
  from invites i where i.owner = auth.uid()
$$;
revoke all on function public.my_invite_stats() from public;
grant execute on function public.my_invite_stats() to authenticated;
