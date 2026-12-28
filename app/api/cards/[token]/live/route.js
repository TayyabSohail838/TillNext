import { route, cardByLink } from '@/lib/api.js';
import { withShop, one } from '@/lib/db.js';
export const GET = route(async (req, { token }) => {
  const { shopId, cardId } = await cardByLink(token);
  return withShop(shopId, (db) => one(db, `select least(c.stamp_count, p.stamps_needed) as count, p.stamps_needed as needed from cards c join programs p on p.id = c.program_id where c.id = $1`, [cardId]));
});
