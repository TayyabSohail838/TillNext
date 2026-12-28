import { route } from '@/lib/api.js';
import { withShop } from '@/lib/db.js';
import { requireStaff } from '@/lib/session.js';
import { cardByToken, cardView } from '@/lib/stamps.js';
export const GET = route(async (req, { token }) => {
  const who = await requireStaff();
  return { card: cardView(await withShop(who.shopId, (db) => cardByToken(db, token))) };
});
