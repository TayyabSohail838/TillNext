import { route, body } from '@/lib/api.js';
import { AppError, pool, withShop, one } from '@/lib/db.js';
import { requireAdmin } from '@/lib/session.js';
import { setPassword } from '@/lib/auth.js';
export const POST = route(async (req, { id }) => {
  const admin = await requireAdmin(), b = await body(req, 1000);
  if (b.billing_status) return void (await pool().query('select admin_set_billing($1, $2, $3)', [admin.id, id, b.billing_status]));
  const o = await withShop(id, (db) => one(db, "select user_id from staff where role = 'owner' order by created_at limit 1"));
  if (!o) throw new AppError('not_found', 'Shop not found.', 404);
  await setPassword(o.user_id, b.owner_password);
});
