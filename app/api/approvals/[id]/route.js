import { route, body } from '@/lib/api.js';
import { withShop } from '@/lib/db.js';
import { requireStaff } from '@/lib/session.js';
import { decideApproval } from '@/lib/stamps.js';
export const POST = route(async (req, { id }) => {
  const who = await requireStaff('owner'), { approve } = await body(req, 1000);
  return (await withShop(who.shopId, (db) => decideApproval(db, who, id, approve === true))) ?? { ok: true };
});
