import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { withShop, pool, one, many } from '../lib/db.js';
import * as S from '../lib/stamps.js';
import * as C from '../lib/customers.js';
import { remind, subscribe } from '../lib/reminders.js';
import { normalisePhone } from '../lib/phone.js';
import { checkShop, openShop, slugFor } from '../lib/register.js';

const id = () => crypto.randomUUID();
const phone = () => '+92399' + String(crypto.randomInt(1e7)).padStart(7, '0');
let A, B;
const rejects = (p, code) => assert.rejects(p, (e) => (assert.equal(e.code, code, e.message), true));

async function makeShop(name) {
  const u = id();
  const { s } = await one(pool(), `select admin_create_shop('test-admin', $1, $2, 'en', '#11403a', '#f5b21a', 3, 'Free haircut', 12, $3, $3, 'Owner') as s`, [name, name, u]);
  return withShop(s, async (db) => {
    const owner = await one(db, 'select id from staff');
    const cashier = await one(db, `insert into staff (shop_id, user_id, username, name, role) values (current_shop(), $1, $1, 'Cashier', 'cashier') returning id`, [id()]);
    return { id: s, slug: name, owner: { staffId: owner.id, role: 'owner' }, cashier: { staffId: cashier.id, role: 'cashier' } };
  });
}
const newCard = (shop, p = phone(), extra = {}) => withShop(shop.id, (db) => C.join(db, { name: 'Ayesha', phone: p, privacy: true, ...extra }));
const fill = async (shop, card, n) => { for (let i = 0; i < n; i++) await withShop(shop.id, (db) => S.addStamp(db, shop.owner, card.id, id(), { approved: true })); };

before(async () => { const x = id().slice(0, 8); A = await makeShop('a-' + x); B = await makeShop('b-' + x); });
after(() => pool().end());

test('one shop cannot read, change or add to another shop', async () => {
  const card = await newCard(A);
  await fill(A, card, 1);
  await withShop(B.id, async (db) => {
    for (const t of ['shops', 'staff', 'programs', 'cards', 'stamp_events', 'consents', 'stamp_approvals', 'push_subscriptions', 'reminders', 'wallet_jobs']) {
      const col = t === 'shops' ? 'id' : 'shop_id';
      assert.equal((await many(db, `select 1 from ${t} where ${col} = $1`, [A.id])).length, 0, t);
    }
    assert.equal((await many(db, 'select 1 from customers')).length, 0, 'customers');
    assert.equal((await db.query("update cards set name = 'x' where id = $1", [card.id])).rowCount, 0);
  });
  await rejects(withShop(B.id, (db) => S.addStamp(db, B.owner, card.id, id())), 'card_not_found');
  await rejects(withShop(B.id, (db) => db.query('insert into reminders (shop_id, card_id, channel) values ($1, $2, $3)', [A.id, card.id, 'web'])), '42501');
  await rejects(withShop(B.id, (db) => db.query('insert into reminders (shop_id, card_id, channel) values ($1, $2, $3)', [B.id, card.id, 'web'])), '23503');
});

test('no shop set means no rows, and login data is out of reach', async () => {
  for (const t of ['shops', 'cards', 'customers', 'staff']) assert.equal((await pool().query(`select 1 from ${t}`)).rowCount, 0, t);
  await rejects(pool().query('select 1 from platform_admins').then((r) => { if (!r.rowCount) throw Object.assign(new Error(), { code: '42501' }); }), '42501');
  await rejects(pool().query('select 1 from auth."user"'), '42501');
});

test('admin functions refuse everyone else', async () => {
  await assert.rejects(pool().query("select * from admin_shops('nobody')"), /not an admin/);
  await assert.rejects(pool().query("select admin_set_payment('nobody', $1, 'paying', 2500)", [A.id]), /not an admin/);
  await assert.rejects(pool().query("select * from admin_weeks('nobody')"), /not an admin/);
});

test('the admin saves a fee, and sees all shops together', async () => {
  const pay = (status, fee, shop = A.id) => one(pool(), "select admin_set_payment('test-admin', $1, $2, $3) as ok", [shop, status, fee]);
  assert.equal((await pay('paying', 2500)).ok, true);
  assert.equal((await pay('paying', 2500, id())).ok, false);
  await rejects(pay('paying', -1), '23514');
  await rejects(pay('free', 0), '23514');
  await fill(A, await newCard(A), 2); await fill(B, await newCard(B), 1);
  const shops = await many(pool(), "select * from admin_shops('test-admin')"), a = shops.find((s) => s.id === A.id);
  assert.deepEqual([a.billing_status, a.monthly_fee], ['paying', 2500]);
  assert.ok(Math.abs(a.trial_days - 30) <= 1);
  assert.equal(shops.find((s) => s.id === B.id).monthly_fee, null);
  const weeks = await many(pool(), "select * from admin_weeks('test-admin')");
  assert.equal(weeks.length, 12);
  assert.equal(weeks.reduce((t, w) => t + w.first + w.again, 0), shops.reduce((t, s) => t + Number(s.visits_30d), 0));
});

test('history cannot be edited or deleted', async () => {
  await rejects(withShop(A.id, (db) => db.query('update stamp_events set delta = 5')), '42501');
  await rejects(withShop(A.id, (db) => db.query('delete from stamp_events')), '42501');
});

test('a double tap or a retry adds one stamp', async () => {
  const card = await newCard(A), r = id();
  const out = await Promise.all([1, 2, 3].map(() => withShop(A.id, (db) => S.addStamp(db, A.cashier, card.id, r))));
  assert.deepEqual(out.map((o) => o.card.count), [1, 1, 1]);
});

test('two phones at the same moment still respect the repeat limit', async () => {
  const card = await newCard(A);
  const out = await Promise.allSettled([id(), id()].map((r) => withShop(A.id, (db) => S.addStamp(db, A.cashier, card.id, r))));
  assert.deepEqual(out.map((o) => o.status).sort(), ['fulfilled', 'rejected']);
});

test('a second stamp inside the limit needs the owner', async () => {
  const card = await newCard(A);
  await withShop(A.id, (db) => S.addStamp(db, A.cashier, card.id, id()));
  await rejects(withShop(A.id, (db) => S.addStamp(db, A.cashier, card.id, id())), 'repeat_limit');
  await withShop(A.id, (db) => S.askApproval(db, A.cashier, card.id));
  await withShop(A.id, (db) => S.askApproval(db, A.cashier, card.id));
  const pending = (await withShop(A.id, C.approvals));
  assert.equal(pending.length, 1);
  await rejects(withShop(A.id, (db) => S.decideApproval(db, A.cashier, pending[0].id, true)), 'forbidden');
  assert.equal((await withShop(A.id, (db) => S.decideApproval(db, A.owner, pending[0].id, true))).card.count, 2);
  await rejects(withShop(A.id, (db) => S.decideApproval(db, A.owner, pending[0].id, true)), 'decided');
});

test('full card: no more stamps, redeem restarts it, undo puts it back', async () => {
  const card = await newCard(A);
  await rejects(withShop(A.id, (db) => S.redeem(db, A.cashier, card.id, id())), 'not_full');
  await fill(A, card, 3);
  await rejects(withShop(A.id, (db) => S.addStamp(db, A.owner, card.id, id(), { approved: true })), 'card_full');
  const r = await withShop(A.id, (db) => S.redeem(db, A.cashier, card.id, id()));
  assert.equal(r.card.count, 0);
  const u = await withShop(A.id, (db) => S.undo(db, A.owner, r.eventId, id()));
  assert.equal(u.card.count, 3);
});

test('undo: cashier refused, once only, and never below what was redeemed', async () => {
  const card = await newCard(A);
  const a = await withShop(A.id, (db) => S.addStamp(db, A.cashier, card.id, id()));
  await rejects(withShop(A.id, (db) => S.undo(db, A.cashier, a.eventId, id())), 'forbidden');
  await withShop(A.id, (db) => S.undo(db, A.owner, a.eventId, id()));
  assert.equal((await withShop(A.id, (db) => S.undo(db, A.owner, a.eventId, id()))).card.count, 0);
  assert.equal((await withShop(A.id, (db) => S.addStamp(db, A.cashier, card.id, id()))).card.count, 1, 'an undone stamp does not hold the limit');
  await fill(A, card, 2);
  const spent = (await withShop(A.id, (db) => C.activity(db))).find((e) => e.card_id === card.id && e.type === 'add' && !e.undone);
  await withShop(A.id, (db) => S.redeem(db, A.owner, card.id, id()));
  await rejects(withShop(A.id, (db) => S.undo(db, A.owner, spent.id, id())), 'not_undoable');
});

test('joining again with a known number does not reveal the card', async () => {
  const p = phone();
  await newCard(A, p);
  await rejects(newCard(A, p), 'already_member');
  assert.ok((await newCard(B, p)).link_token, 'the same person can join another shop');
  await rejects(withShop(A.id, (db) => C.join(db, { name: 'X', phone: phone(), privacy: false })), 'privacy');
});

test('recovery keeps stamps and kills the old card', async () => {
  const card = await newCard(A);
  await fill(A, card, 2);
  const old = await withShop(A.id, (db) => one(db, 'select public_token from cards where id = $1', [card.id]));
  const next = await withShop(A.id, (db) => C.recover(db, card.id));
  assert.notEqual(next.link_token, card.link_token);
  await rejects(withShop(A.id, (db) => S.cardByToken(db, old.public_token)), 'card_not_found');
  assert.equal((await withShop(A.id, (db) => one(db, 'select stamp_count n from cards where id = $1', [card.id]))).n, 2);
});

test('deleting a customer removes the person and keeps the counts', async () => {
  const p = phone(), card = await newCard(A, p, { reminders: true });
  await fill(A, card, 1);
  await rejects(withShop(B.id, (db) => db.query('select forget_card($1)', [card.id])), 'P0001');
  await withShop(A.id, (db) => db.query('select forget_card($1)', [card.id]));
  assert.equal((await withShop(A.id, (db) => C.search(db, p))).length, 0);
  assert.equal((await withShop(A.id, (db) => many(db, 'select 1 from stamp_events where card_id = $1', [card.id]))).length, 1);
  assert.ok((await newCard(A, p)).id, 'and they can join afresh');
});

test('dashboard figures match the activity log', async () => {
  const s = await withShop(A.id, C.stats);
  const log = await withShop(A.id, (db) => C.activity(db, { limit: 1000 }));
  const visits = log.filter((e) => e.type === 'add' && !e.undone);
  assert.equal(s.weeks.length, 12);
  assert.equal(s.weeks.reduce((n, w) => n + w.first + w.again, 0), visits.length);
  assert.equal(s.weeks.reduce((n, w) => n + w.first, 0), new Set(visits.map((e) => e.card_id)).size);
  assert.equal(s.rewards, log.filter((e) => e.type === 'redeem' && !e.undone).length);
});

test('activity filters, pages without gaps, and ignores nonsense', async () => {
  const card = await newCard(A);
  await fill(A, card, 3);
  await withShop(A.id, (db) => S.redeem(db, A.cashier, card.id, id()));
  const get = (f) => withShop(A.id, (db) => C.activity(db, { limit: 1000, ...f }));
  const mine = await get({ card: card.id });
  assert.equal(mine.length, 4);
  assert.deepEqual((await get({ card: card.id, staff: A.cashier.staffId })).map((e) => e.type), ['redeem']);
  assert.equal((await get({ card: card.id, type: 'add' })).length, 3);
  const first = await get({ card: card.id, limit: 2 }), rest = await get({ card: card.id, before: first[1].id });
  assert.deepEqual([...first, ...rest].map((e) => e.id), mine.map((e) => e.id));
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' });
  assert.equal((await get({ card: card.id, from: today, to: today })).length, 4);
  assert.equal((await get({ card: card.id, to: '2020-01-01' })).length, 0);
  assert.equal((await get({ card: card.id, staff: "x' or 1=1", type: 'drop', from: '2026-02-31', to: 'soon', before: '-' })).length, 4);
  assert.equal((await withShop(B.id, (db) => C.activity(db, { card: card.id }))).length, 0, 'another shop sees nothing');
});

test('changing the number of stamps says who gains or loses a reward', async () => {
  const shop = await makeShop('c-' + id().slice(0, 8));
  await fill(shop, await newCard(shop), 3); await fill(shop, await newCard(shop), 2); await newCard(shop);
  const impact = (n) => withShop(shop.id, (db) => C.stampsImpact(db, n));
  assert.deepEqual([await impact(3), await impact(5), await impact(2)], [{ lose: 0, gain: 0 }, { lose: 1, gain: 0 }, { lose: 0, gain: 1 }]);
  assert.deepEqual((await withShop(shop.id, C.nearReward)).map((c) => c.ready).sort(), [false, true]);
});

test('reminders: only with consent, one a week, never twice from two clicks', async () => {
  const yes = await newCard(A, phone(), { reminders: true }), no = await newCard(A);
  assert.deepEqual(await remind(A.id, [no.id], 'whatsapp'), { sent: 0, failed: 0, skipped: 1 });
  assert.deepEqual(await remind(A.id, [yes.id]), { sent: 0, failed: 0, skipped: 1 }, 'no phone notification set up');
  const both = await Promise.all([remind(A.id, [yes.id], 'whatsapp'), remind(A.id, [yes.id], 'whatsapp')]);
  assert.equal(both[0].sent + both[1].sent, 1);
  assert.equal((await remind(B.id, [yes.id], 'whatsapp')).sent, 0, 'another shop cannot remind them');
  const again = await newCard(A, phone(), { reminders: true });
  await withShop(A.id, (db) => C.setReminders(db, again.id, false));
  assert.equal((await remind(A.id, [again.id], 'whatsapp')).sent, 0, 'stopped means stopped');
});

test('notifications only go to real browser push services', async () => {
  const card = await newCard(A), keys = { p256dh: 'x', auth: 'y' };
  for (const endpoint of ['http://fcm.googleapis.com/x', 'https://localhost/x', 'https://evilgoogle.com/x', 'nope']) await rejects(withShop(A.id, (db) => subscribe(db, card.id, { endpoint, keys })), 'bad_subscription');
  await withShop(A.id, (db) => subscribe(db, card.id, { endpoint: 'https://fcm.googleapis.com/fcm/send/abc', keys }));
});

test('phone numbers', () => {
  for (const s of ['0300 1234567', '3001234567', '923001234567', '+92 300-1234567', '00923001234567', '۰۳۰۰۱۲۳۴۵۶۷']) assert.equal(normalisePhone(s), '+923001234567');
  assert.equal(normalisePhone('+44 7700 900123'), '+447700900123');
  for (const s of ['', '12345', 'abc']) assert.throws(() => normalisePhone(s));
});

test('a new owner can register a shop, and only a complete one', async () => {
  const typed = { name: '  Noor  Beauty Salon ', reward: 'Free facial', owner_name: 'Noor', phone: '0300 1234567', card_colour: '#8f1d3f', language: 'en' };
  const shop = checkShop(typed), user = id();
  assert.equal(shop.name, 'Noor Beauty Salon');
  const s = await openShop(shop, user, user), again = await openShop(shop, id(), id());
  assert.notEqual(s, again); // the same name twice still gives two shops
  await withShop(s, async (db) => {
    const row = await one(db, 'select s.*, p.stamps_needed, p.reward from shops s join programs p on p.shop_id = s.id');
    assert.deepEqual([row.contact_phone, row.stamps_needed, row.reward, row.billing_status], ['+923001234567', 5, 'Free facial', 'trial']);
    assert.equal((await one(db, 'select role from staff where user_id = $1', [user])).role, 'owner');
  });
  assert.match(slugFor('نور سیلون'), /^shop-\d{6}$/);
  for (const [k, code] of [['name', 'fields'], ['reward', 'fields'], ['owner_name', 'fields'], ['card_colour', 'fields'], ['phone', 'bad_phone']])
    assert.throws(() => checkShop({ ...typed, [k]: '' }), (e) => e.code === code, k);
});

test('the last 4 digits find a customer, also when they start with 0', async () => {
  await newCard(A, '+923987650123');
  const find = (q) => withShop(A.id, (db) => C.search(db, q));
  for (const q of ['0123', '50123', '0398 7650123', '+923987650123']) assert.equal((await find(q)).length, 1, q);
  assert.equal((await find('123')).length, 0, 'three digits are too few');
});

test('a deleted customer leaves no stamp request behind', async () => {
  const card = await newCard(A);
  await withShop(A.id, (db) => S.askApproval(db, A.cashier, card.id));
  const mine = async () => (await withShop(A.id, C.approvals)).length;
  const before = await mine();
  await withShop(A.id, (db) => db.query('select forget_card($1)', [card.id]));
  assert.equal(await mine(), before - 1);
  assert.ok((await withShop(A.id, (db) => C.activity(db, { limit: 1000 }))).every((e) => typeof e.gone === 'boolean'));
});

test('a card never shows more stamps than it needs', () => {
  assert.equal(S.cardView({ stamp_count: 8, stamps_needed: 4 }).count, 4);
  assert.equal(S.cardView({ stamp_count: 8, stamps_needed: 4 }).full, true);
});
