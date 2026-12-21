-- =========================================================
-- SwipeInvite: Razorpay payments (Supabase → SQL Editor → Run). Safe to run again.
-- Part 1 is safe to run now. Part 2 runs only when real payments go live.
-- =========================================================

-- Part 1: payment records + editing a paid invite without an account
alter table public.invites add column if not exists edit_key text;

create table if not exists public.payments (
  payment_id  text primary key,
  order_id    text unique not null,
  invite_id   text references public.invites(id) on delete set null,
  amount      integer,
  method      text,
  email       text,
  contact     text,
  created_at  timestamptz not null default now()
);
alter table public.payments enable row level security;   -- no policies: only the payment function and admins

-- A customer who paid without signing in edits their invite with the key saved on their phone
create or replace function public.update_invite_with_key(p_id text, p_key text, p_data jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if p_key is null or length(p_key) < 16 then return false; end if;
  update invites set data = p_data, updated_at = now() where id = p_id and edit_key = p_key;
  return found;
end $$;
revoke all on function public.update_invite_with_key(text, text, jsonb) from public;
grant execute on function public.update_invite_with_key(text, text, jsonb) to anon, authenticated;

-- Admins: see payments in the dashboard
create or replace function public.admin_payments()
returns setof public.payments language sql stable security definer set search_path = public as $$
  select * from payments where public.is_admin() order by created_at desc limit 500
$$;
revoke all on function public.admin_payments() from public;
grant execute on function public.admin_payments() to authenticated;

-- Part 2 (GO LIVE ONLY): from now on only a verified payment can create an invite link.
-- revoke insert on public.invites from anon, authenticated;
