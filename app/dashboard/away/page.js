import { pageStaff } from '@/lib/session.js';
import { withShop, one } from '@/lib/db.js';
import { away, AWAY_DAYS, REMINDER_GAP_DAYS } from '@/lib/customers.js';
import { text, whatsappLink } from '@/lib/text.js';
import { daysAgo } from '@/lib/when.js';
import { Top } from '@/components/dash/Top.js';
import AwayList from './AwayList.js';
import s from '@/components/dash/dash.module.css';
export const metadata = { title: 'Away list' };
export default async function Page() {
  const who = await pageStaff('owner');
  const { shop, list } = await withShop(who.shopId, async (db) => ({ shop: await one(db, 'select name, language from shops'), list: await away(db) }));
  const t = text[shop.language];
  const rows = list.map((c) => { const ago = c.reminded_at && daysAgo(c.reminded_at), message = t.remind(c.name, shop.name, c.count, c.needed, c.reward);
    return { id: c.id, name: c.name, count: c.count, needed: c.needed, days: daysAgo(c.last_visit), agreed: c.agreed, reachable: c.reachable, ago, recent: c.reminded_at !== null && ago < REMINDER_GAP_DAYS, wa: c.agreed ? whatsappLink(c.phone, message) : null }; });
  return <><Top title={rows.length ? `${rows.length} ${rows.length === 1 ? 'customer is' : 'customers are'} away` : 'Nobody is away'} of="away" colour="peach"
    lead={rows.length ? `They have not visited for ${AWAY_DAYS} days or more. Each person can get one reminder a week, and only if they agreed to it. WhatsApp opens a ready-written message that you send yourself.` : `When someone has not visited for ${AWAY_DAYS} days, they appear here so you can remind them.`} />
    {rows.length > 0 && <><AwayList rows={rows} /><details className="mt-4"><summary>See the message customers get</summary><p className={`${s.panel} mt-2`} lang={shop.language} dir={t.dir}>{t.remind(list[0].name, shop.name, list[0].count, list[0].needed, list[0].reward)}</p></details></>}</>;
}
