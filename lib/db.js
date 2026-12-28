import pg from 'pg';

const g = globalThis;
export const pool = () => (g.__tillnextPool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 }));

export class AppError extends Error {
  constructor(code, message, status = 400, extra = {}) {
    super(message);
    Object.assign(this, { code, status, extra });
  }
}

// The only way to reach shop data: one transaction, locked to one shop.
export async function withShop(shopId, fn) {
  const c = await pool().connect();
  try {
    await c.query('begin');
    await c.query("select set_config('app.shop_id', $1, true)", [shopId]);
    const out = await fn(c);
    await c.query('commit');
    return out;
  } catch (e) {
    await c.query('rollback').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

export const one = async (c, sql, args) => (await c.query(sql, args)).rows[0];
export const many = async (c, sql, args) => (await c.query(sql, args)).rows;
