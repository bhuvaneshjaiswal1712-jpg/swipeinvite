-- =========================================================
-- SwipeInvite: payment backup, visitor counts, reviews
-- (Supabase → SQL Editor → Run). Safe to run again.
-- =========================================================

-- ---------- 1. Payment backup ----------
-- The couple's details are saved here when checkout opens, so the server can
-- finish the invite by itself if the phone closes the page while paying.
create table if not exists public.pending_orders (
  order_id    text primary key,
  claim       text not null,                 -- secret kept on the customer's phone
  template    text not null,
  data        jsonb,
  names       text,
  owner       uuid references auth.users(id) on delete set null,
  is_test     boolean not null default false,
  created_at  timestamptz not null default now()
);
alter table public.pending_orders enable row level security;   -- no policies: payment functions only
revoke all on public.pending_orders from anon, authenticated;
-- this project gives the server no table access by default, so the payment functions are allowed exactly what they need
grant select, insert, delete on public.pending_orders to service_role;
grant select on public.site_content to service_role;      -- price and the pause switch

alter table public.payments add column if not exists is_test boolean not null default false;

-- Turns one paid order into one invite, exactly once, whoever asks first (phone or Razorpay)
create or replace function public.fulfil_order(
  p_order_id text, p_payment_id text, p_amount integer, p_method text, p_email text, p_contact text,
  p_template text default null, p_data jsonb default null, p_names text default null, p_owner uuid default null, p_test boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare pay payments; pend pending_orders; v_id text; v_key text; v_base text; i int; v_info jsonb;
begin
  perform pg_advisory_xact_lock(hashtext('si-order-' || p_order_id));
  select * into pay from payments where order_id = p_order_id;
  if pay.payment_id is not null and pay.invite_id is not null then
    select edit_key into v_key from invites where id = pay.invite_id;
    return jsonb_build_object('id', pay.invite_id, 'edit_key', v_key, 'repeat', true);
  end if;
  select * into pend from pending_orders where order_id = p_order_id;
  p_template := coalesce(p_template, pend.template);
  p_data     := coalesce(p_data, pend.data);
  p_names    := coalesce(nullif(p_names, ''), pend.names, '');
  p_owner    := coalesce(p_owner, pend.owner);

  if p_template is not null and p_data is not null then
    v_key  := replace(gen_random_uuid()::text, '-', '');
    v_base := left(trim(both '-' from regexp_replace(lower(p_names), '[^a-z0-9]+', '-', 'g')), 40);
    if v_base = '' then v_base := 'invite'; end if;
    v_info := jsonb_build_object('method', 'razorpay', 'order_id', p_order_id, 'payment_id', p_payment_id,
                                 'amount', p_amount, 'at', now(), 'via', p_method);
    if p_test then v_info := v_info || jsonb_build_object('test', true); end if;
    for i in 1..8 loop
      v_id := v_base || '-' || substr(md5(random()::text || clock_timestamp()::text), 1, 4);
      begin
        insert into invites (id, template, data, payment, owner, edit_key)
        values (v_id, p_template, p_data, v_info, p_owner, v_key);
        exit;
      exception when unique_violation then v_id := null;
      end;
    end loop;
    if v_id is null then raise exception 'Could not create a link'; end if;
  end if;

  insert into payments (payment_id, order_id, invite_id, amount, method, email, contact, is_test)
  values (p_payment_id, p_order_id, v_id, p_amount, p_method, p_email, p_contact, p_test)
  on conflict (order_id) do update set invite_id = excluded.invite_id;
  update pending_orders set data = null where order_id = p_order_id;   -- the invite holds the details now
  return jsonb_build_object('id', v_id, 'edit_key', v_key);
end $$;
revoke all on function public.fulfil_order(text, text, integer, text, text, text, text, jsonb, text, uuid, boolean) from public, anon, authenticated;
grant execute on function public.fulfil_order(text, text, integer, text, text, text, text, jsonb, text, uuid, boolean) to service_role;

-- ---------- 2. Visitor counts (totals only: no names, addresses or devices) ----------
create table if not exists public.site_stats (
  day       date not null,
  kind      text not null,
  template  text not null default '',
  n         integer not null default 0,
  primary key (day, kind, template)
);
alter table public.site_stats enable row level security;
revoke all on public.site_stats from anon, authenticated;

create or replace function public.log_site(p_kind text, p_template text default '')
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_kind not in ('visit', 'design', 'start', 'paystep', 'checkout') then return; end if;
  if coalesce(p_template, '') !~ '^[a-z0-9-]{0,30}$' then return; end if;
  -- a flood of made-up design names can't fill the table
  if coalesce(p_template, '') <> '' and (select count(*) from site_stats where day = (now() at time zone 'Asia/Kolkata')::date) > 300
     and not exists (select 1 from site_stats where day = (now() at time zone 'Asia/Kolkata')::date and kind = p_kind and template = p_template) then return; end if;
  insert into site_stats (day, kind, template, n)
  values ((now() at time zone 'Asia/Kolkata')::date, p_kind, coalesce(p_template, ''), 1)
  on conflict (day, kind, template) do update set n = site_stats.n + 1;
end $$;
revoke all on function public.log_site(text, text) from public;
grant execute on function public.log_site(text, text) to anon, authenticated;

create or replace function public.admin_site_stats(p_days integer default 7)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare d0 date := (now() at time zone 'Asia/Kolkata')::date - (greatest(1, least(p_days, 366)) - 1);
begin
  if not public.is_admin() then raise exception 'Team access only' using errcode = '42501'; end if;
  return jsonb_build_object(
    'totals', coalesce((select jsonb_object_agg(kind, s) from (select kind, sum(n) s from site_stats where day >= d0 and template = '' group by kind) x), '{}'::jsonb),
    'designs', coalesce((select jsonb_agg(jsonb_build_object('t', template, 'n', s) order by s desc) from
      (select template, sum(n) s from site_stats where day >= d0 and kind = 'design' and template <> '' group by template) y), '[]'::jsonb),
    'days', coalesce((select jsonb_agg(jsonb_build_object('d', day, 'n', n) order by day) from site_stats where day >= d0 and kind = 'visit' and template = ''), '[]'::jsonb),
    'paid', (select count(*) from payments where not is_test and (created_at at time zone 'Asia/Kolkata')::date >= d0));
end $$;
revoke all on function public.admin_site_stats(integer) from public, anon;
grant execute on function public.admin_site_stats(integer) to authenticated;

-- ---------- 3. Reviews: written by paying customers, shown only after the team approves ----------
create table if not exists public.reviews (
  id          bigserial primary key,
  invite_id   text unique references public.invites(id) on delete cascade,
  name        text not null,
  city        text,
  stars       integer not null check (stars between 1 and 5),
  body        text not null,
  status      text not null default 'pending' check (status in ('pending', 'approved', 'hidden')),
  created_at  timestamptz not null default now()
);
alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;

create or replace function public.submit_review(p_invite text, p_key text, p_name text, p_city text, p_stars integer, p_body text)
returns text language plpgsql security definer set search_path = public as $$
declare inv invites;
begin
  select * into inv from invites where id = p_invite;
  if inv.id is null or not (coalesce(inv.owner = auth.uid(), false) or coalesce(length(p_key) >= 16 and inv.edit_key = p_key, false)) then return 'not_yours'; end if;
  -- only real orders: free team invites, demo and test payments can't leave a review
  if inv.payment ->> 'payment_id' is null or inv.payment ? 'test' or inv.payment ? 'team' or inv.payment ? 'demo' then return 'not_paid'; end if;
  if length(trim(coalesce(p_name, ''))) < 2 or length(trim(coalesce(p_body, ''))) < 10 or p_stars is null or p_stars not between 1 and 5 then return 'incomplete'; end if;
  insert into reviews (invite_id, name, city, stars, body)
  values (p_invite, left(trim(p_name), 60), nullif(left(trim(coalesce(p_city, '')), 40), ''), p_stars, left(trim(p_body), 600))
  on conflict (invite_id) do update set name = excluded.name, city = excluded.city, stars = excluded.stars, body = excluded.body, status = 'pending', created_at = now();
  return 'ok';
end $$;
revoke all on function public.submit_review(text, text, text, text, integer, text) from public;
grant execute on function public.submit_review(text, text, text, text, integer, text) to anon, authenticated;

create or replace function public.get_reviews()
returns table (name text, city text, stars integer, body text, template text)
language sql stable security definer set search_path = public as $$
  select r.name, r.city, r.stars, r.body, i.template from reviews r left join invites i on i.id = r.invite_id
  where r.status = 'approved' order by r.created_at desc limit 12
$$;
revoke all on function public.get_reviews() from public;
grant execute on function public.get_reviews() to anon, authenticated;

create or replace function public.admin_reviews()
returns setof public.reviews language sql stable security definer set search_path = public as $$
  select * from reviews where public.is_admin() order by (status = 'pending') desc, created_at desc limit 300
$$;
revoke all on function public.admin_reviews() from public, anon;
grant execute on function public.admin_reviews() to authenticated;

create or replace function public.admin_set_review(p_id bigint, p_status text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Team access only' using errcode = '42501'; end if;
  update reviews set status = p_status where id = p_id;
end $$;
revoke all on function public.admin_set_review(bigint, text) from public, anon;
grant execute on function public.admin_set_review(bigint, text) to authenticated;
