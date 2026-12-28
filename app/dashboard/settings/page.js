import { pageStaff } from '@/lib/session.js';
import { withShop, one, many } from '@/lib/db.js';
import { Top } from '@/components/dash/Top.js';
import Settings from './Settings.js';
import Staff from './Staff.js';
import Password from './Password.js';
import s from '@/components/dash/dash.module.css';
export const metadata = { title: 'Settings' };
export default async function Page() {
  const who = await pageStaff('owner');
  const d = await withShop(who.shopId, async (db) => ({ shop: await one(db, 'select s.name, s.logo, s.card_colour, s.stamp_colour, s.language, p.stamps_needed, p.reward, p.repeat_limit_hours from shops s join programs p on p.shop_id = s.id'),
    staff: await many(db, "select id, name, username, role from staff where active and role <> 'owner' order by created_at") }));
  return <><Top title="Settings" of="settings" colour="white" /><div className={s.stack}><Settings shop={d.shop} /><Staff staff={d.staff} /><Password /></div></>;
}
