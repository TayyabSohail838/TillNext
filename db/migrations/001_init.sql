-- Every request runs as tillnext_app, which can only see rows of the shop set
-- for the current transaction (app.shop_id). The few lookups that must happen
-- before a shop is known go through the security definer functions at the end.

create function current_shop() returns uuid language sql stable as
$$ select nullif(current_setting('app.shop_id', true), '')::uuid $$;

create table shops (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,39}$'),
  name text not null check (length(name) between 1 and 60),
  logo text check (length(logo) < 300000),
  card_colour text not null default '#11403a' check (card_colour ~ '^#[0-9a-f]{6}$'),
  stamp_colour text not null default '#f5b21a' check (stamp_colour ~ '^#[0-9a-f]{6}$'),
  language text not null default 'ur' check (language in ('ur', 'en')),
  currency text not null default 'PKR',
  time_zone text not null default 'Asia/Karachi',
  plan text not null default 'basic' check (plan in ('basic', 'growth', 'pro')),
  billing_status text not null default 'trial' check (billing_status in ('trial', 'paying', 'stopped')),
  trial_ends_on date not null default current_date + 30,
  created_at timestamptz not null default now()
);

create table staff (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops,
  user_id text not null unique,
  username text not null,
  name text not null check (length(name) between 1 and 60),
  role text not null check (role in ('owner', 'manager', 'cashier')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (id, shop_id)
);

create table programs (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops,
  stamps_needed int not null check (stamps_needed between 2 and 20),
  reward text not null check (length(reward) between 1 and 80),
  repeat_limit_hours int not null default 12 check (repeat_limit_hours between 0 and 720),
  created_at timestamptz not null default now(),
  unique (id, shop_id)
);

-- No shop_id: one phone number is one person. The name lives on the card, so a
-- shop never learns or changes the name a customer gave to another shop.
create table customers (
  id uuid primary key default gen_random_uuid(),
  phone text not null unique check (phone ~ '^\+[1-9][0-9]{8,14}$'),
  created_at timestamptz not null default now()
);

create table cards (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null,
  program_id uuid not null,
  customer_id uuid references customers,        -- null once details are deleted
  name text not null check (length(name) between 1 and 60),
  public_token text not null unique,            -- inside the QR that staff scan
  link_token text not null unique,              -- private link to the web card
  stamp_count int not null default 0 check (stamp_count >= 0),
  wallet_id text,
  created_at timestamptz not null default now(),
  unique (customer_id, program_id),
  unique (id, shop_id),
  foreign key (program_id, shop_id) references programs (id, shop_id)
);
create index on cards (shop_id);

create table stamp_events (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null,
  card_id uuid not null,
  staff_id uuid not null,
  type text not null check (type in ('add', 'undo', 'redeem')),
  delta int not null,
  reverses_id uuid unique references stamp_events,
  request_id uuid not null,
  created_at timestamptz not null default now(),
  unique (shop_id, request_id),
  foreign key (card_id, shop_id) references cards (id, shop_id),
  foreign key (staff_id, shop_id) references staff (id, shop_id),
  check ((type = 'undo') = (reverses_id is not null))
);
create index on stamp_events (card_id, created_at);
create index on stamp_events (shop_id, created_at);

create table stamp_approvals (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null,
  card_id uuid not null,
  requested_by uuid not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  decided_by uuid,
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  foreign key (card_id, shop_id) references cards (id, shop_id),
  foreign key (requested_by, shop_id) references staff (id, shop_id),
  foreign key (decided_by, shop_id) references staff (id, shop_id)
);
create unique index on stamp_approvals (card_id) where status = 'pending';

create table consents (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null,
  card_id uuid not null,
  channel text not null check (channel in ('privacy', 'reminders')),
  agreed_at timestamptz not null default now(),
  withdrawn_at timestamptz,
  foreign key (card_id, shop_id) references cards (id, shop_id)
);
create unique index on consents (card_id, channel) where withdrawn_at is null;

create table push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null,
  card_id uuid not null,
  endpoint text not null,
  keys jsonb not null,
  created_at timestamptz not null default now(),
  unique (card_id, endpoint),
  foreign key (card_id, shop_id) references cards (id, shop_id)
);

create table reminders (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null,
  card_id uuid not null,
  channel text not null check (channel in ('wallet', 'web', 'whatsapp')),
  status text not null default 'sent' check (status in ('sent', 'failed')),
  created_at timestamptz not null default now(),
  foreign key (card_id, shop_id) references cards (id, shop_id)
);
create index on reminders (card_id, created_at);

create table wallet_jobs (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null,
  card_id uuid not null,
  status text not null default 'pending' check (status in ('pending', 'done', 'failed')),
  attempts int not null default 0,
  last_error text,
  run_after timestamptz not null default now(),
  created_at timestamptz not null default now(),
  foreign key (card_id, shop_id) references cards (id, shop_id)
);
create index on wallet_jobs (run_after) where status = 'pending';

create table platform_admins (user_id text primary key);

-- Row-level security ---------------------------------------------------------

alter table shops enable row level security;
create policy own on shops using (id = current_shop()) with check (id = current_shop());
alter table customers enable row level security;
create policy own on customers for select using (
  exists (select 1 from cards c where c.customer_id = customers.id and c.shop_id = current_shop()));
alter table platform_admins enable row level security;

do $$ declare t text; begin
  foreach t in array array['staff','programs','cards','stamp_events','stamp_approvals',
                           'consents','push_subscriptions','reminders','wallet_jobs'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy own on %I using (shop_id = current_shop()) with check (shop_id = current_shop())', t);
  end loop;
end $$;

grant usage on schema public to tillnext_app;
grant select on shops, customers to tillnext_app;
grant update (name, logo, card_colour, stamp_colour, language) on shops to tillnext_app;
grant select, insert, update on staff, programs, cards, stamp_approvals, consents, reminders, wallet_jobs to tillnext_app;
grant select, insert on stamp_events to tillnext_app;   -- never edited, never deleted
grant select, insert, delete on push_subscriptions to tillnext_app;

-- Lookups that happen before a shop is known ----------------------------------

create function shop_by_slug(p text) returns uuid language sql stable security definer set search_path = public, pg_temp as
$$ select id from shops where slug = p $$;

create function card_by_link(p text) returns table (shop_id uuid, card_id uuid) language sql stable security definer set search_path = public, pg_temp as
$$ select c.shop_id, c.id from cards c where c.link_token = p $$;

create function staff_by_user(p text) returns table (staff_id uuid, shop_id uuid, role text, name text)
language sql stable security definer set search_path = public, pg_temp as
$$ select s.id, s.shop_id, s.role, s.name from staff s where s.user_id = p and s.active $$;

create function customer_for_phone(p text) returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare r uuid; begin
  insert into customers (phone) values (p) on conflict (phone) do nothing;
  select id into r from customers where phone = p;
  return r;
end $$;

-- Removes a person from the current shop; stamps stay as anonymous history.
create function forget_card(p uuid) returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare cust uuid; begin
  select customer_id into cust from cards where id = p and shop_id = current_shop();
  if not found then raise exception 'card not found'; end if;
  delete from push_subscriptions where card_id = p;
  update consents set withdrawn_at = now() where card_id = p and withdrawn_at is null;
  update cards set customer_id = null, name = 'Deleted customer',
    public_token = gen_random_uuid()::text, link_token = gen_random_uuid()::text where id = p;
  delete from customers where id = cust and not exists (select 1 from cards where customer_id = cust);
end $$;

create function due_wallet_jobs(n int) returns table (id uuid, shop_id uuid) language sql stable security definer set search_path = public, pg_temp as
$$ select j.id, j.shop_id from wallet_jobs j where j.status = 'pending' and j.run_after <= now() order by j.run_after limit n $$;

-- Inovix admin ----------------------------------------------------------------

create function is_admin(u text) returns boolean language sql stable security definer set search_path = public, pg_temp as
$$ select exists (select 1 from platform_admins where user_id = u) $$;

create function admin_shops(u text) returns table (
  id uuid, slug text, name text, plan text, billing_status text, trial_ends_on date, created_at timestamptz,
  owner_username text, members bigint, visits_30d bigint, last_visit timestamptz)
language plpgsql stable security definer set search_path = public, pg_temp as $$ begin
  if not is_admin(u) then raise exception 'not an admin'; end if;
  return query select s.id, s.slug, s.name, s.plan, s.billing_status, s.trial_ends_on, s.created_at,
    (select st.username from staff st where st.shop_id = s.id and st.role = 'owner' order by st.created_at limit 1),
    (select count(*) from cards c where c.shop_id = s.id and c.customer_id is not null),
    (select count(*) from stamp_events e where e.shop_id = s.id and e.type = 'add' and e.created_at > now() - interval '30 days'
       and not exists (select 1 from stamp_events r where r.reverses_id = e.id)),
    (select max(e.created_at) from stamp_events e where e.shop_id = s.id and e.type = 'add')
  from shops s order by s.created_at desc;
end $$;

create function admin_create_shop(u text, p_slug text, p_name text, p_language text, p_card text, p_stamp text,
  p_needed int, p_reward text, p_limit int, owner_user text, owner_username text, owner_name text) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare s uuid; begin
  if not is_admin(u) then raise exception 'not an admin'; end if;
  insert into shops (slug, name, language, card_colour, stamp_colour)
    values (p_slug, p_name, p_language, p_card, p_stamp) returning shops.id into s;
  insert into programs (shop_id, stamps_needed, reward, repeat_limit_hours) values (s, p_needed, p_reward, p_limit);
  insert into staff (shop_id, user_id, username, name, role) values (s, owner_user, owner_username, owner_name, 'owner');
  return s;
end $$;

create function admin_set_billing(u text, p_shop uuid, p_status text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$ begin
  if not is_admin(u) then raise exception 'not an admin'; end if;
  update shops set billing_status = p_status where id = p_shop;
end $$;

revoke execute on all functions in schema public from public;
grant execute on all functions in schema public to tillnext_app;
