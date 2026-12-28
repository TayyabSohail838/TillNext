// An invented salon with three months of invented visits, so the dashboard has
// something to show. Phone numbers use +92 399, which is not a real network.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createLogin } from '../lib/auth.js';

export async function seed(db) {
  const pass = () => `${['henna', 'mirror', 'comb', 'kajal', 'jasmine'][crypto.randomInt(5)]}-${crypto.randomInt(100000, 999999)}`;
  const logins = { admin: pass(), owner: pass(), cashier: pass() };
  const admin = await createLogin({ username: 'admin', password: logins.admin, name: 'Inovix admin' });
  const owner = await createLogin({ username: 'demo.owner', password: logins.owner, name: 'Sana' });
  const cashier = await createLogin({ username: 'demo.cashier', password: logins.cashier, name: 'Bilal' });
  await db.query('begin');
  await db.query('insert into platform_admins values ($1)', [admin]);
  const shop = (await db.query("select admin_create_shop($1, 'demo-salon', 'Demo Salon', 'en', '#11403a', '#f5b21a', 5, 'Free blow-dry', 12, $2, 'demo.owner', 'Sana') id", [admin, owner])).rows[0].id;
  await db.query("insert into staff (shop_id, user_id, username, name, role) values ($1, $2, 'demo.cashier', 'Bilal', 'cashier')", [shop, cashier]);
  const staff = (await db.query('select id from staff where shop_id = $1', [shop])).rows.map((r) => r.id);
  const program = (await db.query('select id from programs where shop_id = $1', [shop])).rows[0].id;

  let s = 7; const rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647); // same demo every time
  const names = 'Ayesha,Fatima,Zainab,Maryam,Hira,Sadia,Nimra,Iqra,Rabia,Amna,Khadija,Mahnoor,Sidra,Kiran,Bushra,Anum,Javeria,Laiba,Noor,Hafsa,Sumaira,Aliya,Tehmina,Uzma,Farah,Mehwish,Saima,Rida,Komal,Areeba,Eman,Shazia,Nadia,Sobia,Asma,Huma'.split(',');
  const now = Date.now(), DAY = 86400000;
  for (const [i, name] of names.entries()) {
    const cust = (await db.query('insert into customers (phone) values ($1) returning id', [`+92399${String(1000000 + i * 7919).slice(0, 7)}`])).rows[0].id;
    const joined = 80 - Math.floor(i * 2.15), gap = 9 + Math.floor(rnd() * 14), quit = rnd() < 0.36, visits = [];
    for (let d = joined; d > 0.6; d -= gap * (0.7 + rnd() * 0.6)) { if (quit && d < 34) break; visits.push(d); }
    if (!visits.length) visits.push(joined);
    const card = (await db.query('insert into cards (shop_id, program_id, customer_id, name, public_token, link_token, created_at) values ($1,$2,$3,$4,$5,$6,$7) returning id',
      [shop, program, cust, name, crypto.randomBytes(16).toString('base64url'), crypto.randomBytes(16).toString('base64url'), new Date(now - visits[0] * DAY)])).rows[0].id;
    for (const ch of rnd() < 0.75 ? ['privacy', 'reminders'] : ['privacy']) await db.query('insert into consents (shop_id, card_id, channel, agreed_at) values ($1,$2,$3,$4)', [shop, card, ch, new Date(now - visits[0] * DAY)]);
    let n = 0;
    const add = (type, delta, at) => db.query('insert into stamp_events (shop_id, card_id, staff_id, type, delta, request_id, created_at) values ($1,$2,$3,$4,$5,$6,$7)', [shop, card, staff[rnd() < 0.7 ? 1 : 0], type, delta, crypto.randomUUID(), at]);
    for (const d of visits) {
      const at = new Date(now - d * DAY); at.setUTCHours(6 + Math.floor(rnd() * 9), Math.floor(rnd() * 60)); // 11:00 to 20:00 in Pakistan
      if (n === 5) { await add('redeem', -5, new Date(at - 60000)); n = 0; }
      await add('add', 1, at); n++;
    }
    await db.query('update cards set stamp_count = $2 where id = $1', [card, n]);
  }
  await db.query('commit');
  fs.writeFileSync('DEMO-LOGINS.txt', `Demo logins, made on this laptop. Keep this file private.\n\nShop owner   demo.owner     ${logins.owner}\nCashier      demo.cashier   ${logins.cashier}\nInovix admin admin          ${logins.admin}\n`);
}
