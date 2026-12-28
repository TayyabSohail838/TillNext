import { route } from '@/lib/api.js';
import { pool } from '@/lib/db.js';
export const dynamic = 'force-dynamic';
export const GET = route(async () => { await pool().query('select 1'); return { ok: true }; });
