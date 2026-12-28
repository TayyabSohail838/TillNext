'use client';
import { useState } from 'react';
import { text } from '@/lib/text.js';
import { copy } from './copy.js';

export default function OwnerView({ lang }) {
  const c = copy[lang], [on, setOn] = useState(0), [name, , count] = c.away[on];
  return (
    <div className="rounded-[1.25rem] bg-white p-6 text-ink sm:p-10">
      <p className="text-sm text-mute">{c.example}</p>
      <p className="mt-1 font-display text-2xl font-bold text-till lang-ur sm:text-3xl">{c.dashAway}</p>
      <div className="mt-7 grid gap-8 md:grid-cols-2 md:gap-12">
        <ul className="divide-y divide-line border-y border-line">
          {c.away.map(([who, days, stamps], i) => (
            <li key={who}><button type="button" aria-pressed={on === i} onClick={() => setOn(i)} className={`block w-full px-4 py-3 text-start ${on === i ? 'bg-genda/20' : 'hover:bg-paper'}`}>
              <span className="block font-semibold">{who}</span><span className="block text-sm text-mute">{c.awayRow(days, stamps)}</span></button></li>))}
        </ul>
        <div aria-live="polite"><p className="text-sm text-mute">{c.message}</p>
          <p key={on} className="bubble mt-3 max-w-md rounded-2xl rounded-ss-sm bg-[#d9f2dd] px-4 py-3">{text[lang].remind(name, c.shop, count, 5, c.reward)}</p></div>
      </div>
    </div>
  );
}
