import { route } from '@/lib/api.js';
import { withShop } from '@/lib/db.js';
import { requireStaff } from '@/lib/session.js';
import { stats } from '@/lib/customers.js';
export const GET = route(async () => withShop((await requireStaff('owner')).shopId, stats));
