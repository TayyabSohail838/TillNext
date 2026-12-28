import { route } from '@/lib/api.js';
import { withShop } from '@/lib/db.js';
import { requireStaff } from '@/lib/session.js';
import { approvals } from '@/lib/customers.js';
// Asked every few seconds by the owner's open pages, so it answers with ids only.
export const GET = route(async () => ({ ids: (await withShop((await requireStaff('owner')).shopId, approvals)).map((a) => a.id) }));
