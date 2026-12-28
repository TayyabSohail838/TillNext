import crypto from 'node:crypto';
import { AppError, pool, one } from './db.js';
import { normalisePhone } from './phone.js';

// What a new owner typed, checked before a login is made for them.
export function checkShop(b) {
  const t = (k, max) => {
    const v = String(b[k] ?? '').replace(/\s+/g, ' ').trim();
    if (!v || v.length > max) throw new AppError('fields', 'Fill in every field.');
    return v;
  };
  if (!/^#[0-9a-f]{6}$/.test(b.card_colour ?? '')) throw new AppError('fields', 'Choose a card colour.');
  return { name: t('name', 60), reward: t('reward', 80), ownerName: t('owner_name', 60), phone: normalisePhone(b.phone), colour: b.card_colour, language: b.language === 'en' ? 'en' : 'ur' };
}

// The shop's link comes from its name. Urdu names have no Latin letters to use.
export function slugFor(name, again) {
  const base = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32).replace(/-+$/, '');
  const tail = crypto.randomInt(1e5, 1e6);
  return base.length < 2 ? `shop-${tail}` : again ? `${base}-${tail}` : base;
}

export async function openShop(shop, userId, username) {
  for (let i = 0; ; i++) {
    try {
      return (await one(pool(), 'select register_shop($1,$2,$3,$4,$5,$6,$7,$8,$9) as id',
        [slugFor(shop.name, i > 0), shop.name, shop.language, shop.colour, shop.reward, shop.phone, userId, username, shop.ownerName])).id;
    } catch (e) { if (e.code !== '23505' || !/slug/.test(e.constraint) || i > 4) throw e; }
  }
}
