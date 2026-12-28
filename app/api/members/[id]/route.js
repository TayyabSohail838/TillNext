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
  if (b.action === 'delete') { const who = await requireStaff('owner'); 
    await withShop(who.shopId, async (db) => {
      if (!(await one(db, 'select 1 from cards where id = $1 and customer_id is not null', [id]))) throw new AppError('not_found', 'That customer was already deleted.', 404);
      await db.query("update stamp_approvals set status = 'declined', decided_by = $2, decided_at = now() where card_id = $1 and status = 'pending'", [id, who.staffId]);
      await db.query('select forget_card($1)', [id]);
    });
    return;
  }
  throw new AppError('invalid', 'Unknown action.');
});
