'use client';
import { useState } from 'react';
import Act from '@/components/Act.js';
// Numbers are stored as +92300…, but people type 0300… or just the last few digits.
function matches(m, q) {
  if (m.name.toLowerCase().includes(q.toLowerCase())) return true;
  if (!/^[\d\s()+-]+$/.test(q)) return false;
  const typed = q.replace(/\D/g, ''), phone = m.phone.replace(/\D/g, '');
  return typed !== '' && (phone.includes(typed) || (typed[0] === '0' && phone.startsWith(`92${typed.slice(1)}`)));
}
export default function CustomerList({ rows }) {
  const [text, setText] = useState(''), q = text.trim(), found = q ? rows.filter((m) => matches(m, q)) : rows;
  return (
    <div className="mt-5">
      <label className="grid gap-1 font-semibold sm:max-w-sm">Find a customer<input type="search" className="field font-normal" value={text} onChange={(e) => setText(e.target.value)} placeholder="Name or phone number" autoComplete="off" spellCheck={false} enterKeyHint="search" /></label>
      <p role="status" className="mt-2 min-h-6 text-mute">{q && (found.length ? `${found.length} of ${rows.length} customers` : `Nobody matches “${q}”.`)}</p>
      {found.length === 0 ? <button type="button" className="btn btn-quiet mt-2" onClick={() => setText('')}>Show all customers</button>
        : <div className="panel mt-2 overflow-x-auto !p-0"><table className="tbl"><thead><tr><th>Name</th><th className="hidden sm:table-cell">Phone</th><th>Stamps</th><th className="hidden sm:table-cell">Visits</th><th className="hidden sm:table-cell">Last visit</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{found.map((m) => <tr key={m.id}>
            {/* A phone has no room for six columns, so the details sit under the name. */}
            <td className="w-full [overflow-wrap:anywhere] sm:w-auto"><span className="font-semibold" dir="auto">{m.name}</span><span className="block text-sm text-mute tabular-nums sm:hidden">{m.phone}<br />{m.visits ? `${m.visits} ${m.visits === 1 ? 'visit' : 'visits'}, last ${m.last}` : 'No visits yet'}</span></td>
            <td className="hidden whitespace-nowrap tabular-nums sm:table-cell">{m.phone}</td><td className="whitespace-nowrap tabular-nums">{m.count} / {m.needed}</td><td className="hidden tabular-nums sm:table-cell">{m.visits}</td><td className="hidden whitespace-nowrap sm:table-cell">{m.last}</td>
            <td><Act className="tap text-ruby underline" url={`/api/members/${m.id}`} data={{ action: 'delete' }} ask={`Delete ${m.name}’s name and phone number? Their card stops working and this cannot be undone.`}>Delete</Act></td></tr>)}</tbody></table></div>}
    </div>
  );
}
