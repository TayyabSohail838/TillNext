import QRCode from 'qrcode';
import { pageStaff } from '@/lib/session.js';
import { withShop, one } from '@/lib/db.js';
import { collect } from '@/lib/text.js';
import Print from './Print.js';
export const metadata = { title: 'Counter code' };
export default async function Page() {
  const who = await pageStaff('owner'), s = await withShop(who.shopId, (db) => one(db, 'select s.name, s.slug, s.logo, p.stamps_needed as needed, p.reward from shops s join programs p on p.shop_id = s.id'));
  const url = `${process.env.APP_URL}/j/${s.slug}`, qr = await QRCode.toString(url, { type: 'svg', margin: 0 });
  return <div><div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3"><div><h1>Counter code</h1><p className="mt-2 text-mute">Print on A5 and stand it where people pay. It opens <a className="underline" href={url}>{url}</a></p></div><Print /></div>
    <div className="mx-auto flex aspect-[148/210] w-full max-w-md flex-col items-center justify-between bg-white p-[7%] text-center print:max-w-none print:shadow-none shadow">
      <p className="font-display text-3xl font-bold" dir="auto">{s.name}</p>
      <div><p className="font-display text-2xl font-bold">{collect(s.needed, s.reward)}</p><p lang="ur" dir="rtl" className="text-xl">{s.needed} مہریں جمع کریں اور انعام پائیں</p></div>
      <div className="w-3/5" role="img" aria-label="Join code" dangerouslySetInnerHTML={{ __html: qr }} />
      <div><p className="text-lg font-semibold">Scan with your phone camera. No app needed.</p><p lang="ur" dir="rtl" className="text-lg">فون کے کیمرے سے اسکین کریں۔ ایپ کی ضرورت نہیں۔</p></div>
    </div></div>;
}
