'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { send } from '@/components/client.js';
import { Icon } from './Icon.js';
import { useWaiting } from './waiting.js';
import s from './dash.module.css';
const ALL = [['/dashboard', 'Overview', 'home', 'mint'], ['/scan', 'Scan a card', 'scan', 'pink'], ['/dashboard/away', 'Away list', 'away', 'peach'], ['/dashboard/customers', 'Customers', 'people', 'sky'], ['/dashboard/activity', 'Activity', 'list', 'lilac'], ['/dashboard/stand', 'Counter code', 'code', 'yellow'], ['/dashboard/settings', 'Settings', 'settings', 'white']];
const SHORT = { Overview: 'Home', 'Scan a card': 'Scan', 'Away list': 'Away' };
async function signOut() { await send('/api/auth/sign-out').catch(() => {}); location.href = '/login'; }
export default function Menu({ role, shop, name }) {
  const at = usePathname(), [open, setOpen] = useState(false), button = useRef(null), waiting = useWaiting(role === 'owner');
  const links = ALL.filter(([h]) => role === 'owner' || (role === 'manager' && /scan|activity/.test(h)));
  const tabs = role === 'owner' ? links.slice(0, 3) : links, rest = links.slice(tabs.length);
  const here = links.findIndex(([h]) => h === at), tab = open || here >= tabs.length ? tabs.length : here, colour = (i) => `var(--${links[i]?.[3] ?? 'white'})`;
  useEffect(() => {
    if (!open) return;
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); button.current.focus(); } };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [open]);
  // The overview itself says it in large type, so the badge is for every other page.
  const badge = (h) => h === '/dashboard' && at !== h && waiting > 0 && <b className={s.badge}>{waiting}<span className="sr-only"> waiting for your yes</span></b>;
  const shopName = <p className={s.shop}><b dir="auto">{shop}</b><span dir="auto">{name}</span></p>, out = <button type="button" className={s.signOut} onClick={signOut}>Sign out</button>;
  return (
    <>
      <header className={`${s.strip} no-print`}>{shopName}{role !== 'owner' && out}</header>
      {links.length > 0 && <aside className={`${s.side} no-print`}><div className={s.sideCard}>{shopName}
        <nav aria-label="Dashboard" className={s.links}>{links.map(([h, l, icon]) => <Link key={h} href={h} aria-current={at === h ? 'page' : undefined}><Icon of={icon} className={s.icon} />{l}{badge(h)}</Link>)}{here >= 0 && <i style={{ '--at': here, '--c': colour(here) }} aria-hidden />}</nav>{out}</div></aside>}
      {links.length > 0 && <>
        {open && <div className={`${s.shade} no-print`} onClick={() => setOpen(false)} />}
        <nav aria-label="Dashboard" className={`${s.tabs} no-print`}>
          <div className={s.tabRow} style={{ '--count': tabs.length + (rest.length ? 1 : 0) }}>
            {tabs.map(([h, l, icon], i) => <Link key={h} href={h} aria-current={at === h ? 'page' : undefined} data-on={tab === i || undefined} onClick={() => setOpen(false)}><Icon of={icon} className={s.icon} />{SHORT[l] ?? l}{badge(h)}</Link>)}
            {rest.length > 0 && <button ref={button} type="button" aria-expanded={open} aria-controls="more" data-on={tab === tabs.length || undefined} onClick={() => setOpen(!open)}><Icon of="more" className={s.icon} />More</button>}
            {tab >= 0 && <i style={{ '--at': tab, '--c': open ? '#fff' : colour(here) }} aria-hidden />}
          </div>
          {rest.length > 0 && <div id="more" className={s.more} hidden={!open} style={{ '--of': rest.length }}>{rest.map(([h, l, icon, c], i) => <Link key={h} href={h} aria-current={at === h ? 'page' : undefined} style={{ '--c': `var(--${c})`, '--i': i }} onClick={() => setOpen(false)}><Icon of={icon} className={s.icon} />{l}</Link>)}<button type="button" style={{ '--c': '#cfc6c6', '--i': rest.length }} onClick={signOut}>Sign out</button></div>}
        </nav></>}
    </>
  );
}
