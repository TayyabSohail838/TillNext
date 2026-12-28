'use client';
import Form from 'next/form';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { send } from '@/components/client.js';
import Logo from '@/components/Logo.jsx';
import { Icon } from './Icon.js';
import { useWaiting } from './waiting.js';
import s from './dash.module.css';
const SHOP = [['/dashboard', 'Overview', 'home', 'mint'], ['/scan', 'Scan a card', 'scan', 'pink'], ['/dashboard/away', 'Away list', 'away', 'peach'], ['/dashboard/customers', 'Customers', 'people', 'sky'], ['/dashboard/activity', 'Activity', 'list', 'lilac'], ['/dashboard/stand', 'Counter code', 'code', 'yellow'], ['/dashboard/settings', 'Settings', 'settings', 'white']];
// The admin panel is one page, so its menu goes to the parts of that page.
const ADMIN = [['#overview', 'Overview', 'home', 'mint'], ['#shops', 'Shops', 'shop', 'sky'], ['#add', 'Add a shop', 'plus', 'pink']];
const SHORT = { Overview: 'Home', 'Scan a card': 'Scan', 'Away list': 'Away', 'Add a shop': 'Add' };
const ROLE = { owner: 'Owner', manager: 'Manager', cashier: 'Cashier', admin: 'Admin' };
async function signOut() { await send('/api/auth/sign-out').catch(() => {}); location.href = '/login'; }
// The part of the admin page that is on screen: the last one whose top has passed the upper third.
function usePart(on) {
  const [part, setPart] = useState('#overview');
  useEffect(() => {
    if (!on) return;
    const look = () => {
      // At the end of the page nothing can scroll further, so there the part that was asked for counts.
      const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && scrollY > 0;
      setPart((end ? ADMIN.find(([h]) => h === location.hash && h !== '#overview') ?? ADMIN.at(-1) : ADMIN.findLast(([h]) => document.querySelector(h)?.getBoundingClientRect().top <= innerHeight / 3) ?? ADMIN[0])[0]);
    };
    look(); addEventListener('scroll', look, { passive: true }); addEventListener('resize', look);
    return () => { removeEventListener('scroll', look); removeEventListener('resize', look); };
  }, [on]);
  return [part, setPart];
}
export default function Menu({ role, shop, name }) {
  const admin = role === 'admin', path = usePathname(), [part, setPart] = usePart(admin), at = admin ? part : path;
  const [open, setOpen] = useState(false), button = useRef(null), waiting = useWaiting(role === 'owner');
  const links = admin ? ADMIN : SHOP.filter(([h]) => role === 'owner' || (role === 'manager' && /scan|activity/.test(h)));
  const tabs = role === 'owner' ? links.slice(0, 3) : links, rest = links.slice(tabs.length);
  const here = links.findIndex(([h]) => h === at), tab = open || here >= tabs.length ? tabs.length : here, colour = (i) => `var(--${links[i]?.[3] ?? 'white'})`;
  useEffect(() => {
    if (!open) return;
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); button.current.focus(); } };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [open]);
  const current = (h) => (at !== h ? undefined : admin ? 'location' : 'page');
  // The overview itself lists them, so the badge is for every other page.
  const badge = (h) => h === '/dashboard' && at !== h && waiting > 0 && <b className={s.badge}>{waiting}<span className="sr-only"> waiting for your yes</span></b>;
  const out = <button type="button" className={s.signOut} onClick={signOut}>Sign out</button>;
  return (
    <>
      {links.length > 0 && <aside className={`${s.side} no-print`}>
        <Link href={admin ? '/admin' : role === 'owner' ? '/dashboard' : '/scan'} className={s.logo}><Logo /></Link>
        <nav aria-label="Dashboard" className={s.links}>{links.map(([h, l, icon]) => <Link key={h} href={h} aria-current={current(h)} onClick={() => setPart(h)}><Icon of={icon} className={s.icon} />{l}{badge(h)}</Link>)}{here >= 0 && <i style={{ '--at': here, '--c': colour(here) }} aria-hidden />}</nav>
        <div className={s.me}><i aria-hidden>{[...name][0]}</i><p><b dir="auto">{name}</b><span>{ROLE[role]}</span></p>{out}</div></aside>}
      <header className={`${s.bar} no-print`}><p className={s.shop}><b dir="auto">{shop}</b><span dir="auto">{name}</span></p>
        {/* The customer page and the scanner have a search of their own. */}
        {role === 'owner' && path !== '/dashboard/customers' && path !== '/scan' && <Form action="/dashboard/customers" role="search" className={s.find}><Icon of="search" className={s.icon} /><input name="q" type="search" className={s.input} aria-label="Find a customer" placeholder="Find a customer" autoComplete="off" spellCheck={false} enterKeyHint="search" required /></Form>}
        {(role === 'owner' || role === 'manager') && path !== '/scan' && <Link href="/scan" className={`${s.button} ${s.barButton}`}><Icon of="scan" className={s.icon} />Scan a card</Link>}
        {admin && <Link href="#add" className={`${s.button} ${s.barButton}`} onClick={() => setPart('#add')}><Icon of="plus" className={s.icon} />Add a shop</Link>}
        {role !== 'owner' && <span className={links.length > 0 ? s.phoneOnly : undefined}>{out}</span>}</header>
      {links.length > 0 && <>
        {open && <div className={`${s.shade} no-print`} onClick={() => setOpen(false)} />}
        <nav aria-label="Dashboard" className={`${s.tabs} no-print`}>
          <div className={s.tabRow} style={{ '--count': tabs.length + (rest.length ? 1 : 0) }}>
            {tabs.map(([h, l, icon], i) => <Link key={h} href={h} aria-current={current(h)} data-on={tab === i || undefined} onClick={() => { setOpen(false); setPart(h); }}><Icon of={icon} className={s.icon} />{SHORT[l] ?? l}{badge(h)}</Link>)}
            {rest.length > 0 && <button ref={button} type="button" aria-expanded={open} aria-controls="more" data-on={tab === tabs.length || undefined} onClick={() => setOpen(!open)}><Icon of="more" className={s.icon} />More</button>}
            {tab >= 0 && <i style={{ '--at': tab, '--c': open ? '#fff' : colour(here) }} aria-hidden />}
          </div>
          {rest.length > 0 && <div id="more" className={s.more} hidden={!open} style={{ '--of': rest.length }}>{rest.map(([h, l, icon, c], i) => <Link key={h} href={h} aria-current={current(h)} style={{ '--c': `var(--${c})`, '--i': i }} onClick={() => setOpen(false)}><Icon of={icon} className={s.icon} />{l}</Link>)}<button type="button" style={{ '--c': '#cfc6c6', '--i': rest.length }} onClick={signOut}>Sign out</button></div>}
        </nav></>}
    </>
  );
}
