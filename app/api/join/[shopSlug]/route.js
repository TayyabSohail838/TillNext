import { route, body, limit, shopBySlug } from '@/lib/api.js';
import { withShop } from '@/lib/db.js';
import { join } from '@/lib/customers.js';
export const POST = route(async (req, { shopSlug }) => {
  limit(req, 'join', 20, 10); // a whole salon can share one Wi-Fi address
  const shop = await shopBySlug(shopSlug), b = await body(req, 2000);
  const card = await withShop(shop, (db) => join(db, b));
  return { url: `/c/${card.link_token}` };
});
