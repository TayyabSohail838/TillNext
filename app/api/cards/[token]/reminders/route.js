import { route, body, cardByLink } from '@/lib/api.js';
import { withShop } from '@/lib/db.js';
import { setReminders } from '@/lib/customers.js';
export const POST = route(async (req, { token }) => {
  const { shopId, cardId } = await cardByLink(token), { on } = await body(req, 1000);
  await withShop(shopId, (db) => setReminders(db, cardId, on === true));
});
