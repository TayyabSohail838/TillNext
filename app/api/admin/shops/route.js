import { route, body } from '@/lib/api.js';
import { AppError, pool, one } from '@/lib/db.js';
import { requireAdmin } from '@/lib/session.js';
import { createLogin, deleteLogin } from '@/lib/auth.js';
export const POST = route(async (req) => {
  const admin = await requireAdmin(), b = await body(req, 5000), t = (k) => String(b[k] ?? '').trim();
  for (const k of ['name', 'slug', 'reward', 'owner_name']) if (!t(k)) throw new AppError('invalid', 'Fill in every field.');
  if (!/^[a-z0-9][a-z0-9-]{1,39}$/.test(t('slug'))) throw new AppError('invalid', 'The link name uses small letters, numbers and dashes.');
  if ((await one(pool(), 'select shop_by_slug($1) as id', [t('slug')])).id) throw new AppError('slug_taken', 'That link name is taken. Try another.', 409);
  const user = await createLogin({ username: t('owner_username'), password: b.owner_password, name: t('owner_name') });
  try {
    await pool().query('select admin_create_shop($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)', [admin.id, t('slug'), t('name'), b.language, b.card_colour, b.stamp_colour, Number(b.stamps_needed), t('reward'), 12, user, t('owner_username'), t('owner_name')]);
  } catch (e) { await deleteLogin(user); throw e; }
});
