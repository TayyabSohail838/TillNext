import { AppError, one } from './db.js';

const CARD = `select c.id, c.name, c.stamp_count, c.wallet_id, c.customer_id, p.stamps_needed, p.reward, p.repeat_limit_hours
  from cards c join programs p on p.id = c.program_id`;

export const cardView = (c) => ({
  id: c.id, name: c.name, count: Math.min(c.stamp_count, c.stamps_needed), needed: c.stamps_needed, reward: c.reward,
  full: c.stamp_count >= c.stamps_needed,
});

export async function cardByToken(db, token) {
  const card = await one(db, `${CARD} where c.public_token = $1`, [token]);
  if (!card) throw new AppError('card_not_found', 'This card does not belong to your shop, or it has been replaced.', 404);
  return card;
}

// Locks the card, so two staff phones cannot change it at the same moment.
async function lock(db, id) {
  await db.query('select 1 from cards where id = $1 for update', [id]);
  const card = await one(db, `${CARD} where c.id = $1`, [id]);
  if (!card) throw new AppError('card_not_found', 'Card not found.', 404);
  if (!card.customer_id) throw new AppError('card_closed', 'This customer’s details were deleted.', 409);
  return card;
}

const seen = (db, requestId) => one(db, 'select id, card_id from stamp_events where request_id = $1', [requestId]);

async function record(db, who, card, type, delta, requestId, reverses = null) {
  const ev = await one(db, `insert into stamp_events (shop_id, card_id, staff_id, type, delta, request_id, reverses_id)
    values (current_shop(), $1, $2, $3, $4, $5, $6) returning id`, [card.id, who.staffId, type, delta, requestId, reverses]);
  card.stamp_count += delta;
  await db.query('update cards set stamp_count = $2 where id = $1', [card.id, card.stamp_count]);
  await queueWallet(db, card.id);
  return { card: cardView(card), eventId: ev.id };
}

export async function queueWallet(db, cardId) {
  if (!process.env.GOOGLE_WALLET_ISSUER_ID) return;
  await db.query('insert into wallet_jobs (shop_id, card_id) values (current_shop(), $1)', [cardId]);
}

export async function addStamp(db, who, cardId, requestId, { approved = false } = {}) {
  const card = await lock(db, cardId);
  const dup = await seen(db, requestId);
  if (dup) return { card: cardView(card), eventId: dup.id, repeated: true };
  if (card.stamp_count >= card.stamps_needed)
    throw new AppError('card_full', 'This card is full. Give the reward and tap Redeem first.', 409);

  if (!approved) {
    const last = await one(db, `select e.created_at from stamp_events e where e.card_id = $1 and e.type = 'add'
      and e.created_at > now() - make_interval(hours => $2)
      and not exists (select 1 from stamp_events r where r.reverses_id = e.id)
      order by e.created_at desc limit 1`, [card.id, card.repeat_limit_hours]);
    if (last) throw new AppError('repeat_limit', `Already stamped in the last ${card.repeat_limit_hours === 1 ? 'hour' : `${card.repeat_limit_hours} hours`}.`, 409, { lastStampAt: last.created_at });
  }
  return record(db, who, card, 'add', 1, requestId);
}

export async function redeem(db, who, cardId, requestId) {
  const card = await lock(db, cardId);
  const dup = await seen(db, requestId);
  if (dup) return { card: cardView(card), eventId: dup.id, repeated: true };
  if (card.stamp_count < card.stamps_needed)
    throw new AppError('not_full', `This card needs ${card.stamps_needed - card.stamp_count} more ${card.stamps_needed - card.stamp_count === 1 ? 'stamp' : 'stamps'}.`, 409);
  return record(db, who, card, 'redeem', -card.stamp_count, requestId);
}

export async function undo(db, who, eventId, requestId) {
  if (who.role === 'cashier') throw new AppError('forbidden', 'Only a manager or the owner can undo.', 403);
  const ev = await one(db, 'select id, card_id, type, delta, created_at from stamp_events where id = $1', [eventId]);
  if (!ev) throw new AppError('not_found', 'That entry was not found.', 404);
  if (ev.type === 'undo') throw new AppError('not_undoable', 'An undo cannot be undone.', 409);
  const card = await lock(db, ev.card_id);
  const done = await one(db, 'select id from stamp_events where reverses_id = $1', [ev.id]);
  if (done) return { card: cardView(card), eventId: done.id, repeated: true };
  // A stamp from before a reward is already spent; a reward with newer stamps
  // after it cannot be put back without overfilling the card.
  const blocker = await one(db, `select 1 from stamp_events e where e.card_id = $1 and e.id <> $2 and e.created_at >= $3
    and e.type = any($4) and not exists (select 1 from stamp_events r where r.reverses_id = e.id)`,
    [card.id, ev.id, ev.created_at, ev.type === 'add' ? ['redeem'] : ['add', 'redeem']]);
  if (blocker) throw new AppError('not_undoable', 'Newer activity on this card depends on this entry. Undo the newer entry first.', 409);
  return record(db, who, card, 'undo', -ev.delta, requestId, ev.id);
}

export async function askApproval(db, who, cardId) {
  await lock(db, cardId);
  await db.query(`insert into stamp_approvals (shop_id, card_id, requested_by) values (current_shop(), $1, $2)
    on conflict (card_id) where status = 'pending' do nothing`, [cardId, who.staffId]);
  return one(db, "select id from stamp_approvals where card_id = $1 and status = 'pending'", [cardId]);
}

export async function decideApproval(db, who, id, approve) {
  if (who.role !== 'owner') throw new AppError('forbidden', 'Only the owner can approve a repeat stamp.', 403);
  const a = await one(db, `update stamp_approvals set status = $2, decided_by = $3, decided_at = now()
    where id = $1 and status = 'pending' returning card_id`, [id, approve ? 'approved' : 'declined', who.staffId]);
  if (!a) throw new AppError('decided', 'This request was already answered.', 409);
  return approve ? addStamp(db, who, a.card_id, id, { approved: true }) : null; // the approval id doubles as request id
}
