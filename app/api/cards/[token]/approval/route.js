import { route, body } from '@/lib/api.js';
import { withShop } from '@/lib/db.js';
import { requireStaff } from '@/lib/session.js';
import { cardByToken, askApproval } from '@/lib/stamps.js';
export const POST = route(async (req, { token }) => {
  const who = await requireStaff(); await body(req, 1000);
  return withShop(who.shopId, async (db) => askApproval(db, who, (await cardByToken(db, token)).id));
});
