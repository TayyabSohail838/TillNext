import { route, body } from '@/lib/api.js';
import { AppError, withShop } from '@/lib/db.js';
import { requireStaff } from '@/lib/session.js';
import { stampsImpact } from '@/lib/customers.js';
export const POST = route(async (req) => {
  const who = await requireStaff('owner'), b = await body(req);
  if (b.logo && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(b.logo)) throw new AppError('bad_logo', 'Use a PNG, JPG or WebP picture for the logo.');
  const needed = Number(b.stamps_needed), hours = Number(b.repeat_limit_hours);
  if (!Number.isInteger(needed) || needed < 2 || needed > 20) throw new AppError('invalid', 'Choose between 2 and 20 stamps.');
  if (!Number.isInteger(hours) || hours < 0 || hours > 720) throw new AppError('invalid', 'Choose a repeat limit between 0 and 720 hours.');
  const name = String(b.name ?? '').trim(), reward = String(b.reward ?? '').trim();
  if (!name || name.length > 60) throw new AppError('invalid', 'Enter a shop name, up to 60 letters.');
  if (!reward || reward.length > 80) throw new AppError('invalid', 'Enter a reward, up to 80 letters.');
  await withShop(who.shopId, async (db) => {
    const { lose, gain } = await stampsImpact(db, needed), people = (n) => (n === 1 ? '1 customer' : `${n} customers`);
    if (lose && b.confirmed !== true) throw new AppError('confirm', `${people(lose)} ${lose === 1 ? 'has' : 'have'} a full card and a reward waiting. With ${needed} stamps the card is no longer full, and they must collect more before they get it.`, 409);
    if (gain && b.confirmed !== true) throw new AppError('confirm', `${people(gain)} will have a full card at once and can ask for the reward today.`, 409);
    await db.query('update shops set name = $1, logo = $2, card_colour = $3, stamp_colour = $4, language = $5', [name, b.logo || null, b.card_colour, b.stamp_colour, b.language]);
    await db.query('update programs set stamps_needed = $1, reward = $2, repeat_limit_hours = $3', [needed, reward, hours]);
  });
});
