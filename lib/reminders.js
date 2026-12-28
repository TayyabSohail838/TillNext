import * as webpush from 'web-push';
import { AppError, withShop, one, many } from './db.js';
import { REMINDER_GAP_DAYS } from './customers.js';
import { text } from './text.js';
import { walletOn, walletRemind } from './wallet.js';

const HOSTS = /(^|\.)(googleapis\.com|google\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/;

export async function subscribe(db, cardId, sub) {
  let host = '';
  try { const u = new URL(sub?.endpoint); if (u.protocol === 'https:') host = u.hostname; } catch { /* refused below */ }
  // Only real browser push services, so nobody can point our server elsewhere.
  if (!HOSTS.test(host) || typeof sub.keys?.p256dh !== 'string' || typeof sub.keys?.auth !== 'string' || sub.endpoint.length > 1000) throw new AppError('bad_subscription', 'This browser cannot receive notifications.');
  if ((await one(db, 'select count(*)::int n from push_subscriptions where card_id = $1', [cardId])).n >= 5) throw new AppError('too_many', 'Notifications are already on for several phones.');
  await db.query(`insert into push_subscriptions (shop_id, card_id, endpoint, keys) values (current_shop(), $1, $2, $3) on conflict (card_id, endpoint) do nothing`,
    [cardId, sub.endpoint, { p256dh: sub.keys.p256dh, auth: sub.keys.auth }]);
}

// Reserves the reminder before sending, so two clicks can never send it twice.
const reserve = (shopId, cardId, channel) => withShop(shopId, async (db) => {
  await db.query('select 1 from cards where id = $1 for update', [cardId]);
  const c = await one(db, `select c.id, c.name, c.stamp_count, c.link_token, c.wallet_id, p.stamps_needed, p.reward, s.name as shop, s.language,
      exists (select 1 from consents k where k.card_id = c.id and k.channel = 'reminders' and k.withdrawn_at is null) as agreed,
      exists (select 1 from reminders r where r.card_id = c.id and r.status = 'sent' and r.created_at > now() - make_interval(days => $2)) as recent
    from cards c join programs p on p.id = c.program_id join shops s on s.id = c.shop_id where c.id = $1 and c.customer_id is not null`, [cardId, REMINDER_GAP_DAYS]);
  if (!c) return { skip: 'not_found' };
  if (!c.agreed) return { skip: 'not_agreed' };
  if (c.recent) return { skip: 'recent' };
  const subs = await many(db, 'select id, endpoint, keys from push_subscriptions where card_id = $1', [cardId]);
  const via = channel ?? (walletOn() && c.wallet_id ? 'wallet' : subs.length ? 'web' : null);
  if (!via) return { skip: 'unreachable' };
  const r = await one(db, 'insert into reminders (shop_id, card_id, channel) values (current_shop(), $1, $2) returning id', [cardId, via]);
  return { id: r.id, via, c, subs };
});

async function webSend(shopId, subs, payload) {
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'https://tillnext.invalid', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  let ok = false;
  for (const s of subs) {
    try { await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys }, JSON.stringify(payload), { TTL: 86400, timeout: 10000 }); ok = true; }
    catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) await withShop(shopId, (db) => db.query('delete from push_subscriptions where id = $1', [s.id]));
      else console.error('web push failed', e.statusCode ?? e.message);
    }
  }
  return ok;
}

export async function remind(shopId, cardIds, channel = null) {
  const result = { sent: 0, failed: 0, skipped: 0 };
  for (const cardId of cardIds) {
    const r = await reserve(shopId, cardId, channel);
    if (r.skip) { result.skipped++; continue; }
    let ok = true; // whatsapp: the owner sends it from their own phone
    if (r.via !== 'whatsapp') {
      const { c } = r, message = text[c.language].remind(c.name, c.shop, c.stamp_count, c.stamps_needed, c.reward);
      try {
        ok = r.via === 'wallet' ? await walletRemind(cardId, c.shop, message)
          : await webSend(shopId, r.subs, { title: c.shop, body: message, url: `/c/${c.link_token}`, dir: text[c.language].dir });
      } catch (e) { console.error('reminder failed', e.message); ok = false; }
    }
    if (!ok) await withShop(shopId, (db) => db.query("update reminders set status = 'failed' where id = $1", [r.id]));
    result[ok ? 'sent' : 'failed']++;
  }
  return result;
}
