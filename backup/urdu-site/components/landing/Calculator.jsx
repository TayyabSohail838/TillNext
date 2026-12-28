'use client';
import { useState } from 'react';
import { copy, PRICE } from './copy.js';

const MAX = 40, num = (n) => n.toLocaleString('en-US');
export default function Calculator({ lang }) {
  const c = copy[lang], [people, setPeople] = useState(5), [spend, setSpend] = useState(1500);
  const earn = people * spend, needed = Math.ceil(PRICE / spend);
  const money = (n) => <bdi className="whitespace-nowrap">PKR {num(n)}</bdi>;
  const mark = 'tabular-nums underline decoration-genda decoration-[.12em] underline-offset-[.14em]';
  const step = Math.min(15, 100 / Math.max(1, people - 1)); // the hand never opens wider than this
  return (
    <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <div>
        <p className="font-display text-[clamp(1.7rem,3.6vw,2.9rem)] font-bold leading-[1.2] text-till lang-ur" aria-live="polite">
          {c.calcA} <span className={mark}>{people}</span> {c.calcB(people)} <span className={mark}>{money(earn)}</span>{lang === 'ur' ? '۔' : '.'}
        </p>
        <div className="mt-9 grid gap-7 sm:grid-cols-2">
          <label className="block"><span className="flex justify-between gap-3"><span>{c.people}</span><strong className="tabular-nums">{people}</strong></span>
            <input type="range" min="1" max={MAX} value={people} onChange={(e) => setPeople(+e.target.value)} className="mt-1 h-11 w-full accent-till" /></label>
          <label className="block"><span className="flex justify-between gap-3"><span>{c.spend}</span><strong className="tabular-nums">{money(spend)}</strong></span>
            <input type="range" min="300" max="10000" step="100" value={spend} onChange={(e) => setSpend(+e.target.value)} className="mt-1 h-11 w-full accent-till" /></label>
        </div>
        <p className="mt-8 max-w-xl text-sm text-mute">{c.calcNote}</p>
      </div>
      <div>
        <div className="hand" aria-hidden dir="ltr">{Array.from({ length: MAX }, (_, i) => (
          <span key={i} data-in={i < people || undefined} data-pays={i < needed || undefined} style={{ '--turn': `${(Math.min(i, people - 1) - (people - 1) / 2) * step}deg`, zIndex: i }}><b>{num(spend)}</b><i /></span>))}</div>
        <p className="mt-6 flex justify-between gap-3 border-t border-line pt-3"><span className="flex items-center gap-2"><span className="size-3.5 rounded-sm bg-genda" />{c.takings}</span><strong className="tabular-nums">{money(earn)}</strong></p>
        <p className="mt-2 flex justify-between gap-3"><span className="flex items-center gap-2"><span className="size-3.5 rounded-sm bg-till" />{c.cost}</span><strong className="tabular-nums">{money(PRICE)}</strong></p>
        <p className="mt-4 text-lg font-semibold">{c.pays(needed)}</p>
      </div>
    </div>
  );
}
