import { route, body } from '@/lib/api.js';
import { AppError } from '@/lib/db.js';
import { requireStaff } from '@/lib/session.js';
import { remind } from '@/lib/reminders.js';
export const POST = route(async (req) => {
  const who = await requireStaff('owner'), b = await body(req, 50000);
  if (!Array.isArray(b.cards) || !b.cards.length || b.cards.length > 500) throw new AppError('invalid', 'Choose between 1 and 500 customers.');
  return remind(who.shopId, [...new Set(b.cards)], b.channel === 'whatsapp' ? 'whatsapp' : null);
});
