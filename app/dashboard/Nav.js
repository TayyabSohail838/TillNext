'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
const ALL = [['/dashboard', 'Overview'], ['/dashboard/away', 'Away list'], ['/dashboard/customers', 'Customers'], ['/dashboard/activity', 'Activity'], ['/dashboard/stand', 'Counter code'], ['/dashboard/settings', 'Settings'], ['/scan', 'Scan a card']];
export default function Nav({ role }) {
  const at = usePathname(), bar = useRef(null), [more, setMore] = useState({ start: false, end: false });
  // Which edges have links past them. Those edges fade, so it is clear the menu slides.
  const look = useCallback(() => { const b = bar.current; if (b) setMore({ start: b.scrollLeft > 4, end: b.scrollLeft + b.clientWidth < b.scrollWidth - 4 }); }, []);
  // On a phone the menu is one sliding row: bring the current page to the middle.
  useEffect(() => {
    const b = bar.current, a = b.querySelector('[aria-current]');
    if (a) b.scrollLeft = a.offsetLeft - (b.clientWidth - a.offsetWidth) / 2;
    look();
    addEventListener('resize', look);
    return () => removeEventListener('resize', look);
  }, [at, look]);
  return <nav ref={bar} aria-label="Dashboard" onScroll={look} className="slide relative -mx-2 mt-2 flex gap-1 overflow-x-auto p-1 md:mt-5 md:grid" style={{ '--fade-start': more.start ? '2.5rem' : '0px', '--fade-end': more.end ? '2.5rem' : '0px' }}>{ALL.filter(([h]) => role === 'owner' || h === '/scan' || h.endsWith('activity')).map(([h, l]) =>
    <Link key={h} href={h} aria-current={at === h ? 'page' : undefined} className={`flex min-h-11 shrink-0 items-center rounded-lg px-3 py-2 whitespace-nowrap ${at === h ? 'bg-genda font-semibold text-ink' : 'hover:bg-white/10'}`}>{l}</Link>)}</nav>;
}
