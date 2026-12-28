import QRCode from 'qrcode';
import { pageStaff } from '@/lib/session.js';
import { withShop, one } from '@/lib/db.js';
import { collect } from '@/lib/text.js';
import { Top } from '@/components/dash/Top.js';
import Print from './Print.js';
import s from '@/components/dash/dash.module.css';
export const metadata = { title: 'Counter code' };
export default async function Page() {
  const who = await pageStaff('owner'), shop = await withShop(who.shopId, (db) => one(db, 'select s.name, s.slug, s.logo, p.stamps_needed as needed, p.reward from shops s join programs p on p.shop_id = s.id'));
  const url = `${process.env.APP_URL}/j/${shop.slug}`, qr = await QRCode.toString(url, { type: 'svg', margin: 0 });
  return <><Top title="Counter code" of="code" shape="ticket" colour="yellow" lead={<>Print on A5 and stand it where people pay. It opens <a className={`${s.link} [overflow-wrap:anywhere]`} href={url}>{url}</a></>}><Print /></Top>
    {/* White, so printing it does not use up the ink. */}
    <div className={s.poster}>
      <h2 dir="auto">{shop.name}</h2>
      <div><strong>{collect(shop.needed, shop.reward)}</strong><p lang="ur" dir="rtl" className="text-lg">{shop.needed} مہریں جمع کریں اور انعام پائیں</p></div>
      <div className={s.qr} role="img" aria-label="Join code" dangerouslySetInnerHTML={{ __html: qr }} />
      <div><p className="font-semibold">Scan with your phone camera. No app needed.</p><p lang="ur" dir="rtl">فون کے کیمرے سے اسکین کریں۔ ایپ کی ضرورت نہیں۔</p></div>
    </div></>;
}
