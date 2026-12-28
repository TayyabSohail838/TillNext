import crypto from 'node:crypto';
import { AppError, one, many } from './db.js';
import { normalisePhone } from './phone.js';
import { queueWallet } from './stamps.js';

const token = () => crypto.randomBytes(16).toString('base64url');
export const AWAY_DAYS = 30;
export const REMINDER_GAP_DAYS = 7;

export async function join(db, { name, phone, privacy, reminders }) {
  name = String(name ?? '').trim().replace(/\s+/g, ' ');
  if (!name || name.length > 60) throw new AppError('bad_name', 'Enter your name.');
  if (privacy !== true) throw new AppError('privacy', 'Accept the privacy notice to get a card.');
  const { id: customer } = await one(db, 'select customer_for_phone($1) as id', [normalisePhone(phone)]);
  const program = await one(db, 'select id from programs order by created_at limit 1');
  const card = await one(db, `insert into cards (shop_id, program_id, customer_id, name, public_token, link_token)
    values (current_shop(), $1, $2, $3, $4, $5) on conflict (customer_id, program_id) do nothing returning id, link_token`,
    [program.id, customer, name, token(), token()]);
  // Never hand an existing card to whoever types its number.
  if (!card) throw new AppError('already_member', 'This number already has a card here. Ask at the counter and they will send it to your WhatsApp.', 409);
  for (const ch of reminders === true ? ['privacy', 'reminders'] : ['privacy'])
    await db.query('insert into consents (shop_id, card_id, channel) values (current_shop(), $1, $2)', [card.id, ch]);
  return card;
}

export async function setReminders(db, cardId, on) {
  if (on) await db.query(`insert into consents (shop_id, card_id, channel) values (current_shop(), $1, 'reminders')
    on conflict (card_id, channel) where withdrawn_at is null do nothing`, [cardId]);
  else {
    await db.query("update consents set withdrawn_at = now() where card_id = $1 and channel = 'reminders' and withdrawn_at is null", [cardId]);
    await db.query('delete from push_subscriptions where card_id = $1', [cardId]);
  }
}

// New phone: both tokens change, so the lost phone's card stops working, and the
// link goes only to the number on file. Whoever holds that number gets the card.
export async function recover(db, cardId) {
  const c = await one(db, `update cards c set public_token = $2, link_token = $3 from customers cu
    where c.id = $1 and cu.id = c.customer_id returning c.id, c.name, c.link_token, cu.phone`, [cardId, token(), token()]);
  if (!c) throw new AppError('card_not_found', 'Card not found.', 404);
  await db.query('delete from push_subscriptions where card_id = $1', [cardId]);
  await queueWallet(db, cardId);
  return c;
}

export async function search(db, q) {
  q = String(q ?? '').trim();
  if (q.length < 3) return [];
  let phone = null;
  try { phone = normalisePhone(q); } catch { /* a name, or part of a number */ }
  const digits = q.replace(/\D/g, ''); // kept as typed: the last 4 digits can start with a 0
  return many(db, `select c.id, c.name, c.public_token as token, least(c.stamp_count, p.stamps_needed) as count, p.stamps_needed as needed, '…' || right(cu.phone, 4) as phone
    from cards c join customers cu on cu.id = c.customer_id join programs p on p.id = c.program_id
    where cu.phone = $1 or (length($2) >= 4 and cu.phone like '%' || $2) or ($2 = '' and strpos(lower(c.name), lower($3)) > 0)
    order by c.name limit 8`, [phone, digits, q]);
}

const VISITS = `(select e.card_id, e.created_at from stamp_events e where e.type = 'add'
  and not exists (select 1 from stamp_events r where r.reverses_id = e.id))`;

export const members = (db) => many(db, `select c.id, c.name, cu.phone, least(c.stamp_count, p.stamps_needed) as count, p.stamps_needed as needed, c.created_at as joined,
    max(v.created_at) as last_visit, count(v.card_id)::int as visits
  from cards c join customers cu on cu.id = c.customer_id join programs p on p.id = c.program_id
  left join ${VISITS} v on v.card_id = c.id group by c.id, cu.phone, p.stamps_needed order by max(v.created_at) desc nulls last, c.created_at desc`);

export const away = (db) => many(db, `select * from (
    select c.id, c.name, cu.phone, c.link_token, least(c.stamp_count, p.stamps_needed) as count, p.stamps_needed as needed, p.reward,
      max(v.created_at) as last_visit,
      exists (select 1 from consents k where k.card_id = c.id and k.channel = 'reminders' and k.withdrawn_at is null) as agreed,
      (c.wallet_id is not null or exists (select 1 from push_subscriptions s where s.card_id = c.id)) as reachable,
      (select max(r.created_at) from reminders r where r.card_id = c.id and r.status = 'sent') as reminded_at
    from cards c join customers cu on cu.id = c.customer_id join programs p on p.id = c.program_id
    join ${VISITS} v on v.card_id = c.id
    group by c.id, cu.phone, p.stamps_needed, p.reward) x
  where last_visit < now() - make_interval(days => $1) order by last_visit desc`, [AWAY_DAYS]);

// Filters come from the address bar, so anything that is not a real id or date is ignored.
const uuid = (x) => (/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x) ? x : null);
const date = (x) => { const d = /^\d{4}-\d{2}-\d{2}$/.test(x) ? new Date(`${x}T00:00:00Z`) : NaN; return !Number.isNaN(+d) && d.toISOString().startsWith(x) ? x : null; };
export const activity = (db, { limit = 200, staff, type, from, to, card, before } = {}) => many(db, `select e.id, e.type, e.created_at, e.card_id, c.name as customer, s.name as staff, c.customer_id is null as gone,
    exists (select 1 from stamp_events r where r.reverses_id = e.id) as undone, o.type as undid
  from stamp_events e join cards c on c.id = e.card_id join staff s on s.id = e.staff_id
  left join stamp_events o on o.id = e.reverses_id cross join shops
  where ($2::uuid is null or e.staff_id = $2) and ($3::text is null or e.type = $3) and ($4::uuid is null or e.card_id = $4)
    and ($5::date is null or e.created_at >= $5::date::timestamp at time zone shops.time_zone)
    and ($6::date is null or e.created_at < ($6::date + 1)::timestamp at time zone shops.time_zone)
    and ($7::uuid is null or (e.created_at, e.id) < (select b.created_at, b.id from stamp_events b where b.id = $7))
  order by e.created_at desc, e.id desc limit $1`, [limit, uuid(staff), ['add', 'redeem', 'undo'].includes(type) ? type : null, uuid(card), date(from), date(to), uuid(before)]);

// Cards that are full, and cards that need one more stamp.
export const nearReward = (db) => many(db, `select c.id, c.name, c.stamp_count >= p.stamps_needed as ready from cards c join programs p on p.id = c.program_id
  where c.customer_id is not null and c.stamp_count >= p.stamps_needed - 1 order by c.name`);

// Who gains or loses a reward if the card needs a different number of stamps.
export const stampsImpact = (db, needed) => one(db, `select count(*) filter (where c.stamp_count >= p.stamps_needed and c.stamp_count < $1)::int as lose,
    count(*) filter (where c.stamp_count < p.stamps_needed and c.stamp_count >= $1)::int as gain
  from cards c join programs p on p.id = c.program_id where c.customer_id is not null`, [needed]);

export const approvals = (db) => many(db, `select a.id, a.created_at, c.name as customer, s.name as staff
  from stamp_approvals a join cards c on c.id = a.card_id join staff s on s.id = a.requested_by
  where a.status = 'pending' and c.customer_id is not null order by a.created_at`);

export async function stats(db) {
  const totals = await one(db, `with v as ${VISITS}, tz as (select time_zone z from shops),
      m as (select date_trunc('month', now() at time zone z) at time zone z as start, (date_trunc('month', now() at time zone z) - interval '1 month') at time zone z as prev from tz),
      -- The same number of days last month, so the 5th is compared with the 5th.
      l as (select prev, least(prev + (now() - start), start) as until from m),
      per as (select card_id, count(*) n, min(created_at) first_at from v group by card_id)
    select (select count(*) from cards where customer_id is not null)::int as members,
      (select count(*) from cards, m where customer_id is not null and created_at >= m.start)::int as new_members,
      (select count(*) from cards, l where customer_id is not null and created_at >= l.prev and created_at < l.until)::int as new_before,
      (select count(*) from v, m where v.created_at >= m.start)::int as visits_month,
      (select count(*) from v, l where v.created_at >= l.prev and v.created_at < l.until)::int as visits_before,
      (select count(*) from stamp_events e, m where type = 'redeem' and e.created_at >= m.start and not exists (select 1 from stamp_events r where r.reverses_id = e.id))::int as rewards_month,
      (select count(*) from per where n > 1)::int as returning,
      (select count(*) from stamp_events e where type = 'redeem' and not exists (select 1 from stamp_events r where r.reverses_id = e.id))::int as rewards,
      (select count(distinct r.card_id) from reminders r join v on v.card_id = r.card_id
        and v.created_at between r.created_at and r.created_at + interval '30 days' where r.status = 'sent')::int as won_back,
      (select count(distinct card_id) from reminders where status = 'sent')::int as reminded`);
  // "New" is a customer's first ever visit; every later one is a return.
  const weeks = await many(db, `with v as ${VISITS}, tz as (select time_zone z from shops),
      n as (select created_at, row_number() over (partition by card_id order by created_at) k from v),
      w as (select generate_series(date_trunc('week', now() at time zone z) - interval '11 weeks', date_trunc('week', now() at time zone z), interval '1 week') as week, z from tz)
    select to_char(w.week, 'YYYY-MM-DD') as week, count(n.k) filter (where n.k = 1)::int as first, count(n.k) filter (where n.k > 1)::int as again
    from w left join n on date_trunc('week', n.created_at at time zone w.z) = w.week group by w.week order by w.week`);
  return { ...totals, weeks };
}
