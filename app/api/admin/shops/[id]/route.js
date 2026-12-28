import { route, body } from '@/lib/api.js';
import { AppError, pool, withShop, one } from '@/lib/db.js';
import { requireAdmin } from '@/lib/session.js';
import { setPassword } from '@/lib/auth.js';
export const POST = route(async (req, { id }) => {
  const admin = await requireAdmin(), b = await body(req, 1000);
  if (b.billing_status) {
    if (!['trial', 'paying', 'stopped'].includes(b.billing_status)) throw new AppError('invalid', 'Choose trial, paying or stopped.');
    const typed = String(b.monthly_fee ?? '').trim(), fee = typed === '' ? null : Number(typed);
    if (fee !== null && !(Number.isInteger(fee) && fee >= 0 && fee <= 1000000)) throw new AppError('invalid', 'The fee is a whole number of rupees, up to 1,000,000.');
    if (!(await one(pool(), 'select admin_set_payment($1, $2, $3, $4) as ok', [admin.id, id, b.billing_status, fee])).ok) throw new AppError('not_found', 'Shop not found.', 404);
    return;
  }
  const o = await withShop(id, (db) => one(db, "select user_id from staff where role = 'owner' order by created_at limit 1"));
  if (!o) throw new AppError('not_found', 'Shop not found.', 404);
  await setPassword(o.user_id, b.owner_password);
});
