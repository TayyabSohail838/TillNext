// Google Wallet. Off until GOOGLE_WALLET_ISSUER_ID and GOOGLE_WALLET_KEY_FILE are
// set; the web card does the whole job without it.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { pool, withShop, one, many } from './db.js';

const API = 'https://walletobjects.googleapis.com/walletobjects/v1';
export const walletOn = () => Boolean(process.env.GOOGLE_WALLET_ISSUER_ID && process.env.GOOGLE_WALLET_KEY_FILE);
let key, access;
const account = () => (key ??= JSON.parse(fs.readFileSync(process.env.GOOGLE_WALLET_KEY_FILE, 'utf8')));
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function sign(claims) {
  const input = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64(claims)}`;
  return `${input}.${crypto.sign('RSA-SHA256', Buffer.from(input), account().private_key).toString('base64url')}`;
}
async function bearer() {
  if (access && access.until > Date.now()) return access.token;
  const now = Math.floor(Date.now() / 1000);
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', signal: AbortSignal.timeout(10000),
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: sign({
      iss: account().client_email, scope: 'https://www.googleapis.com/auth/wallet_object.issuer', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }) }),
  });
  if (!r.ok) throw new Error(`Google sign-in ${r.status}`);
  const j = await r.json();
  access = { token: j.access_token, until: Date.now() + (j.expires_in - 120) * 1000 };
  return access.token;
}
async function call(method, url, payload) {
  const r = await fetch(API + url, { method, signal: AbortSignal.timeout(10000), headers: { authorization: `Bearer ${await bearer()}`, 'content-type': 'application/json' }, body: payload && JSON.stringify(payload) });
  if (r.status === 404) return null; // the customer never saved this card to Google Wallet
  if (!r.ok) throw new Error(`Google Wallet ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r.json();
}

const objectId = (cardId) => `${process.env.GOOGLE_WALLET_ISSUER_ID}.card_${cardId.replaceAll('-', '')}`;
const ROW = `select c.id, c.name, c.stamp_count, c.public_token, c.link_token, p.id as program, p.stamps_needed, p.reward, s.name as shop, s.slug, s.card_colour
  from cards c join programs p on p.id = c.program_id join shops s on s.id = c.shop_id where c.id = $1`;
const objectFor = (c) => ({
  id: objectId(c.id),
  classId: `${process.env.GOOGLE_WALLET_ISSUER_ID}.program_${c.program.replaceAll('-', '')}`,
  state: 'ACTIVE', accountName: c.name, accountId: c.id.slice(0, 8),
  barcode: { type: 'QR_CODE', value: `TN1:${c.public_token}` },
  loyaltyPoints: { label: 'Stamps', balance: { string: `${c.stamp_count} / ${c.stamps_needed}` } },
  textModulesData: [{ id: 'reward', header: 'Reward', body: c.reward }],
  linksModuleData: { uris: [{ id: 'card', uri: `${process.env.APP_URL}/c/${c.link_token}`, description: 'Open web card' }] },
});

export async function saveUrl(db, cardId) {
  if (!walletOn()) return null;
  const c = await one(db, ROW, [cardId]);
  const object = objectFor(c);
  const cls = { id: object.classId, issuerName: c.shop, programName: `${c.shop} card`, reviewStatus: 'UNDER_REVIEW', hexBackgroundColor: c.card_colour,
    programLogo: { sourceUri: { uri: `${process.env.APP_URL}/api/logo/${c.slug}` } } };
  return `https://pay.google.com/gp/v/save/${sign({ iss: account().client_email, aud: 'google', typ: 'savetowallet', iat: Math.floor(Date.now() / 1000),
    origins: [process.env.APP_URL], payload: { loyaltyClasses: [cls], loyaltyObjects: [object] } })}`;
}

export async function walletRemind(cardId, header, text) {
  const o = await call('GET', `/loyaltyObject/${objectId(cardId)}`);
  if (!o?.hasUsers) return false;
  await call('POST', `/loyaltyObject/${objectId(cardId)}/addMessage`, { message: { id: crypto.randomUUID(), header, body: text, messageType: 'TEXT_AND_NOTIFY' } });
  return true;
}

// The stamp is already saved; this only brings the wallet card up to date.
export async function runWalletJobs() {
  if (!walletOn()) return;
  for (const job of await many(pool(), 'select * from due_wallet_jobs(20)')) {
    const row = await withShop(job.shop_id, async (db) => {
      const j = await one(db, `update wallet_jobs set attempts = attempts + 1, run_after = now() + make_interval(mins => (attempts + 1) * (attempts + 1))
        where id = $1 and status = 'pending' and run_after <= now() returning card_id, attempts`, [job.id]);
      return j && { ...j, card: await one(db, ROW, [j.card_id]) };
    });
    if (!row) continue;
    let status = 'done', error = null, saved = false;
    try {
      const { id, classId, ...patch } = objectFor(row.card);
      saved = Boolean((await call('PATCH', `/loyaltyObject/${id}`, patch))?.hasUsers);
    } catch (e) { error = e.message; status = row.attempts >= 8 ? 'failed' : 'pending'; }
    await withShop(job.shop_id, async (db) => {
      await db.query('update wallet_jobs set status = $2, last_error = $3 where id = $1', [job.id, status, error]);
      if (!error) await db.query('update cards set wallet_id = $2 where id = $1', [row.card_id, saved ? objectId(row.card_id) : null]);
    });
  }
}
