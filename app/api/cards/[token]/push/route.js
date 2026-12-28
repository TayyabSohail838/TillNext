import { route, body, limit, cardByLink } from '@/lib/api.js';
import { withShop } from '@/lib/db.js';
import { subscribe } from '@/lib/reminders.js';
import { setReminders } from '@/lib/customers.js';
export const POST = route(async (req, { token }) => {
  limit(req, 'push', 30, 10);
  const { shopId, cardId } = await cardByLink(token), sub = await body(req, 4000);
  await withShop(shopId, async (db) => { await subscribe(db, cardId, sub); await setReminders(db, cardId, true); });
});
