'use client';
import { send } from '@/components/client.js';
import Ask from './Ask.js';
// For a customer with a new phone: the old card stops working, and the new link goes to the number on file.
export default function NewPhone({ card, className, onDone }) {
  async function make() {
    const w = window.open('', '_blank'); // opened now, because browsers block a window that opens later
    try { const { url } = await send(`/api/members/${card.id}`, { action: 'recover' }); if (w) w.location = url; else location.href = url; onDone?.(); } catch (e) { w?.close(); throw e; }
  }
  return <Ask label="New phone" className={className} title={`Make a new card for ${card.name}?`} body="The stamps are kept and the old card stops working. WhatsApp opens so you can send the new link to the number on file." yes="Make a new card" run={make} />;
}
