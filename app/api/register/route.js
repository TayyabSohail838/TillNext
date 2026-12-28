import { route, body, limit } from '@/lib/api.js';
import { checkLogin, createLogin, deleteLogin } from '@/lib/auth.js';
import { checkShop, openShop } from '@/lib/register.js';
export const POST = route(async (req) => {
  limit(req, 'register-try', 30, 10);
  const b = await body(req, 3000), username = String(b.username ?? '').trim().toLowerCase();
  const shop = checkShop(b);
  checkLogin({ username, password: b.password });
  limit(req, 'register', 5, 60);
  const user = await createLogin({ username, password: b.password, name: shop.ownerName });
  try { await openShop(shop, user, username); } catch (e) { await deleteLogin(user); throw e; }
});
