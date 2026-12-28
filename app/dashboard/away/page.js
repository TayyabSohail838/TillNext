import { pageStaff } from '@/lib/session.js';
import { withShop, one } from '@/lib/db.js';
import { away, AWAY_DAYS, REMINDER_GAP_DAYS } from '@/lib/customers.js';
import { text, whatsappLink } from '@/lib/text.js';
import { daysAgo } from '@/lib/when.js';
import AwayList from './AwayList.js';
export const metadata = { title: 'Away list' };
export default async function Page() {
  const who = await pageStaff('owner');
  const { shop, list } = await withShop(who.shopId, async (db) => ({ shop: await one(db, 'select name, language from shops'), list: await away(db) }));
  const t = text[shop.language];
  const rows = list.map((c) => { const ago = c.reminded_at && daysAgo(c.reminded_at), message = t.remind(c.name, shop.name, c.count, c.needed, c.reward);
    return { id: c.id, name: c.name, count: c.count, needed: c.needed, days: daysAgo(c.last_visit), agreed: c.agreed, reachable: c.reachable, ago, recent: c.reminded_at !== null && ago < REMINDER_GAP_DAYS, wa: c.agreed ? whatsappLink(c.phone, message) : null }; });
  return <div><h1>{rows.length ? `${rows.length} ${rows.length === 1 ? 'customer has' : 'customers have'} been away ${AWAY_DAYS} days or more` : `Nobody has been away for ${AWAY_DAYS} days`}</h1>
    <p className="mt-2 max-w-xl text-mute">{rows.length ? 'Each person can get one reminder a week, and only if they agreed to it. Phone notifications are free. WhatsApp opens a ready-written message that you send yourself.' : 'When someone stops visiting, they appear here so you can remind them.'}</p>
    {rows.length > 0 && <><AwayList rows={rows} /><details className="mt-4"><summary className="text-mute underline">See the message customers get</summary><p className="panel mt-2" lang={shop.language} dir={t.dir}>{t.remind(list[0].name, shop.name, list[0].count, list[0].needed, list[0].reward)}</p></details></>}</div>;
}
