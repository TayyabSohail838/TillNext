import { route } from '@/lib/api.js';
import { withShop } from '@/lib/db.js';
import { requireStaff } from '@/lib/session.js';
import { search } from '@/lib/customers.js';
export const GET = route(async (req) => {
  const who = await requireStaff();
  return { cards: await withShop(who.shopId, (db) => search(db, new URL(req.url).searchParams.get('q'))) };
});
