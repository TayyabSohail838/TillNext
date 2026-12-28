-- Shops can register themselves from the home page. The phone number is how
-- Inovix reaches an owner who has lost their password.
alter table shops add column contact_phone text check (contact_phone ~ '^\+[1-9][0-9]{8,14}$');

create function register_shop(p_slug text, p_name text, p_language text, p_card text, p_reward text, p_phone text,
  owner_user text, owner_username text, owner_name text) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare s uuid; begin
  insert into shops (slug, name, language, card_colour, contact_phone)
    values (p_slug, p_name, p_language, p_card, p_phone) returning shops.id into s;
  insert into programs (shop_id, stamps_needed, reward) values (s, 8, p_reward);
  insert into staff (shop_id, user_id, username, name, role) values (s, owner_user, owner_username, owner_name, 'owner');
  return s;
end $$;

drop function admin_shops(text);
create function admin_shops(u text) returns table (
  id uuid, slug text, name text, plan text, billing_status text, trial_ends_on date, created_at timestamptz,
  owner_username text, members bigint, visits_30d bigint, last_visit timestamptz, contact_phone text)
language plpgsql stable security definer set search_path = public, pg_temp as $$ begin
  if not is_admin(u) then raise exception 'not an admin'; end if;
  return query select s.id, s.slug, s.name, s.plan, s.billing_status, s.trial_ends_on, s.created_at,
    (select st.username from staff st where st.shop_id = s.id and st.role = 'owner' order by st.created_at limit 1),
    (select count(*) from cards c where c.shop_id = s.id and c.customer_id is not null),
    (select count(*) from stamp_events e where e.shop_id = s.id and e.type = 'add' and e.created_at > now() - interval '30 days'
       and not exists (select 1 from stamp_events r where r.reverses_id = e.id)),
    (select max(e.created_at) from stamp_events e where e.shop_id = s.id and e.type = 'add'),
    s.contact_phone
  from shops s order by s.created_at desc;
end $$;

revoke execute on all functions in schema public from public;
grant execute on all functions in schema public to tillnext_app;
