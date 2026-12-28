import { route, body } from '@/lib/api.js';
import { AppError, withShop, one } from '@/lib/db.js';
import { requireStaff } from '@/lib/session.js';
import { recover } from '@/lib/customers.js';
import { text, whatsappLink } from '@/lib/text.js';
export const POST = route(async (req, { id }) => {
  const b = await body(req, 1000);
  if (b.action === 'recover') {
    const who = await requireStaff();
    return withShop(who.shopId, async (db) => {
      const c = await recover(db, id), s = await one(db, 'select name, language from shops');
      return { url: whatsappLink(c.phone, text[s.language].recover(c.name, s.name, `${process.env.APP_URL}/c/${c.link_token}`)) };
    });
  }
  if (b.action === 'delete') { const who = await requireStaff('owner'); await withShop(who.shopId, (db) => db.query('select forget_card($1)', [id])); return; }
  throw new AppError('invalid', 'Unknown action.');
});
