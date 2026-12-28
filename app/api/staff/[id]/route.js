import { route, body } from '@/lib/api.js';
import { AppError, withShop, one } from '@/lib/db.js';
import { requireStaff } from '@/lib/session.js';
import { setPassword, checkPassword, endSessions } from '@/lib/auth.js';
export const POST = route(async (req, { id }) => {
  const who = await requireStaff('owner'), b = await body(req, 1000);
  if (b.password !== undefined) checkPassword(b.password);
  const s = await withShop(who.shopId, (db) => one(db, b.remove ? "update staff set active = false where id = $1 and role <> 'owner' returning user_id" : 'select user_id from staff where id = $1 and active', [id]));
  if (!s) throw new AppError('not_found', 'That staff login was not found.', 404);
  if (b.remove) await endSessions(s.user_id); else await setPassword(s.user_id, b.password);
});
