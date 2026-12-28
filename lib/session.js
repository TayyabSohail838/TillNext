import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from './auth.js';
import { AppError, pool, one } from './db.js';

export async function getUser() {
  const s = await auth().api.getSession({ headers: await headers() });
  return s?.user ?? null;
}
// Checked on every request, so removing a staff member takes effect at once.
export async function getStaff() {
  const user = await getUser();
  if (!user) return null;
  const m = await one(pool(), 'select * from staff_by_user($1)', [user.id]);
  return m ? { userId: user.id, staffId: m.staff_id, shopId: m.shop_id, role: m.role, name: m.name } : null;
}
export async function requireStaff(...roles) {
  const who = await getStaff();
  if (!who) throw new AppError('signed_out', 'You are signed out. Sign in again.', 401);
  if (roles.length && !roles.includes(who.role)) throw new AppError('forbidden', 'Your login cannot do this. Ask the owner.', 403);
  return who;
}
export async function requireAdmin() {
  const user = await getUser();
  if (!user || !(await one(pool(), 'select is_admin($1) as ok', [user.id])).ok) throw new AppError('forbidden', 'Not allowed.', 403);
  return user;
}
export async function pageStaff(...roles) {
  const who = await getStaff();
  // The Inovix admin has no shop: /start sends them to the admin panel, and everyone else to the login page.
  if (!who) redirect('/start');
  if (roles.length && !roles.includes(who.role)) redirect('/scan');
  return who;
}
