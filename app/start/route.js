import { redirect } from 'next/navigation';
import { getStaff, requireAdmin } from '@/lib/session.js';
export const dynamic = 'force-dynamic';
export async function GET() {
  const who = await getStaff();
  if (who) redirect(who.role === 'owner' ? '/dashboard' : '/scan');
  const admin = await requireAdmin().catch(() => null);
  redirect(admin ? '/admin' : '/login');
}
