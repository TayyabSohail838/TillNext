import { after } from 'next/server';
import { route, body } from '@/lib/api.js';
import { withShop } from '@/lib/db.js';
import { requireStaff } from '@/lib/session.js';
import { cardByToken, addStamp } from '@/lib/stamps.js';
import { runWalletJobs } from '@/lib/wallet.js';
export const POST = route(async (req, { token }) => {
  const who = await requireStaff(), { request_id } = await body(req, 1000);
  const out = await withShop(who.shopId, async (db) => addStamp(db, who, (await cardByToken(db, token)).id, request_id));
  after(() => runWalletJobs().catch((e) => console.error('wallet jobs', e.message)));
  return out;
});
