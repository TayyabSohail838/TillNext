-- What each shop pays Inovix every month, in whole rupees. Empty means nobody has written it down yet.
alter table shops add column monthly_fee int check (monthly_fee between 0 and 1000000);

drop function admin_shops(text);
create function admin_shops(u text) returns table (
  id uuid, slug text, name text, plan text, billing_status text, trial_ends_on date, created_at timestamptz,
  owner_username text, members bigint, visits_30d bigint, last_visit timestamptz, contact_phone text, monthly_fee int, trial_days int)
language plpgsql stable security definer set search_path = public, pg_temp as $$ begin
  if not is_admin(u) then raise exception 'not an admin'; end if;
  return query select s.id, s.slug, s.name, s.plan, s.billing_status, s.trial_ends_on, s.created_at,
    (select st.username from staff st where st.shop_id = s.id and st.role = 'owner' order by st.created_at limit 1),
    (select count(*) from cards c where c.shop_id = s.id and c.customer_id is not null),
    (select count(*) from stamp_events e where e.shop_id = s.id and e.type = 'add' and e.created_at > now() - interval '30 days'
       and not exists (select 1 from stamp_events r where r.reverses_id = e.id)),
    (select max(e.created_at) from stamp_events e where e.shop_id = s.id and e.type = 'add'),
    s.contact_phone, s.monthly_fee, s.trial_ends_on - (now() at time zone 'Asia/Karachi')::date
  from shops s order by s.created_at desc;
end $$;

-- Visits of all shops together, week by week. "First" is the first visit of a card, the rest are returns.
create function admin_weeks(u text) returns table (week text, first int, again int)
language plpgsql stable security definer set search_path = public, pg_temp as $$ begin
  if not is_admin(u) then raise exception 'not an admin'; end if;
  return query with n as (
      select date_trunc('week', e.created_at at time zone 'Asia/Karachi') as wk, row_number() over (partition by e.card_id order by e.created_at) as k
      from stamp_events e where e.type = 'add' and not exists (select 1 from stamp_events r where r.reverses_id = e.id)),
    w as (select generate_series(date_trunc('week', now() at time zone 'Asia/Karachi') - interval '11 weeks', date_trunc('week', now() at time zone 'Asia/Karachi'), interval '1 week') as wk)
  select to_char(w.wk, 'YYYY-MM-DD'), (count(n.k) filter (where n.k = 1))::int, (count(n.k) filter (where n.k > 1))::int
  from w left join n on n.wk = w.wk group by w.wk order by w.wk;
end $$;

-- The payment state and the fee are changed together, in one form.
drop function admin_set_billing(text, uuid, text);
create function admin_set_payment(u text, p_shop uuid, p_status text, p_fee int) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$ begin
  if not is_admin(u) then raise exception 'not an admin'; end if;
  update shops set billing_status = p_status, monthly_fee = p_fee where id = p_shop;
  return found;
end $$;

revoke execute on all functions in schema public from public;
grant execute on all functions in schema public to tillnext_app;
