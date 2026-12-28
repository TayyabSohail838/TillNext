import { route, body } from '@/lib/api.js';
import { AppError, withShop, one, many } from '@/lib/db.js';
import { requireStaff } from '@/lib/session.js';
import { createLogin, deleteLogin, checkLogin } from '@/lib/auth.js';
const MAX = { basic: 3, growth: 10, pro: Infinity }; // logins besides the owner
export const POST = route(async (req) => {
  const who = await requireStaff('owner'), b = await body(req, 2000), name = String(b.name ?? '').trim();
  if (!name || name.length > 60) throw new AppError('bad_name', 'Enter the staff member’s name.');
  if (!['manager', 'cashier'].includes(b.role)) throw new AppError('invalid', 'Choose cashier or manager.');
  checkLogin(b);
  const room = async (db) => {
    const { plan, n } = await one(db, "select plan, (select count(*)::int from staff where active and role <> 'owner') as n from shops for update");
    if (n >= MAX[plan]) throw new AppError('plan_limit', `Your plan includes ${MAX[plan]} staff logins. Remove one to add another.`, 409);
  };
  // People removed before usernames were freed still hold theirs.
  for (const old of await withShop(who.shopId, (db) => many(db, 'select user_id from staff where username = $1 and not active', [b.username]))) await deleteLogin(old.user_id);
  const user = await createLogin({ username: b.username, password: b.password, name });
  try {
    await withShop(who.shopId, async (db) => { await room(db); await db.query('insert into staff (shop_id, user_id, username, name, role) values (current_shop(), $1, $2, $3, $4)', [user, b.username, name, b.role]); });
  } catch (e) { await deleteLogin(user); throw e; }
});
