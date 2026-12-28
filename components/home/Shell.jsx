'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Logo from '@/components/Logo.jsx';
import { copy } from '@/components/landing/copy.js';
import { home } from './copy.js';
import { head, text } from './font.js';
import { CardInitial, CardStamps } from './Shapes.jsx';
import Wordmark from './Wordmark.jsx';
import s from './home.module.css';

export const REGISTER = '/register';

// The cards that flew out of the opening come back at the end and make one pile. Lowest first: its look, its colour, how it lies,
// and how long before the last card it lands. They come from the right and the left in turn.
const PILE = [[CardStamps, '#ffe600', 13, .5], [CardInitial, '#2a4bff', -11, .4], [CardStamps, '#1fe26c', 8, .3], [CardInitial, '#8f1d3f', -7, .2], [CardStamps, '#f6f1e4', 5, .1], [CardInitial, '#1f1d1d', -2, 0]];

// What the home, registration and sign-in pages share: header and footer. page is 'register' or 'login', and leaves out the link to itself.
export default function Shell({ lang, page = false, children }) {
  const c = copy[lang], t = home[lang], [open, setOpen] = useState(false), button = useRef(null), nav = useRef(null), foot = useRef(null), [here, setHere] = useState(null), base = page ? c.home : '';
  const to = (h) => ({ register: REGISTER, privacy: '/privacy', calc: '/how' })[h] ?? (h[0] === '#' ? `${base}${h}` : h);
  useEffect(() => {
    if (!open) return;
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); button.current.focus(); } };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [open]);
  useEffect(() => { // which section is a little above the middle of the screen
    if (page) return;
    const names = new Map(t.nav.map(([h]) => [document.querySelector(h)?.closest('section'), h])), inside = new Set();
    names.delete(undefined);
    const o = new IntersectionObserver((all) => { all.forEach((e) => inside[e.isIntersecting ? 'add' : 'delete'](names.get(e.target))); setHere([...inside].at(-1) ?? null); }, { rootMargin: '-40% 0px -59.9% 0px' });
    names.forEach((h, e) => o.observe(e));
    return () => o.disconnect();
  }, [page, t]);
  useEffect(() => { // slide the pill behind the link of that section
    const pill = nav.current.lastElementChild;
    const place = () => {
      const link = nav.current.querySelector('[aria-current]');
      pill.toggleAttribute('data-on', !!link);
      if (link) { pill.style.width = `${link.offsetWidth}px`; pill.style.transform = `translateX(${link.offsetLeft}px)`; pill.style.background = `var(--${link.dataset.colour})`; }
    };
    place(); addEventListener('resize', place); document.fonts?.ready.then(() => nav.current && place());
    return () => removeEventListener('resize', place);
  }, [here]);
  useEffect(() => { // --s is how far away the cards and the big name still are: 1 is off the screen, 0 is in place
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const pile = foot.current.querySelector(`.${s.pile}`), name = foot.current.querySelector(`.${s.wordmark}`), was = new Map();
    let frame = 0;
    const put = (e, x) => { const v = Math.min(1, Math.max(0, x)).toFixed(4); if (was.get(e) !== v) { was.set(e, v); e.style.setProperty('--s', v); } };
    const draw = () => {
      frame = 0;
      if (!foot.current) return; // the visitor has just left the page
      if (pile) { const r = pile.getBoundingClientRect(), x = (r.top + r.height * .55 - innerHeight * .62) / (innerHeight * .5); for (const e of pile.children) put(e, x); }
      const r = name.getBoundingClientRect(); put(name.firstElementChild, (r.bottom - innerHeight) / r.height);
    };
    const ask = () => { frame ||= requestAnimationFrame(draw); };
    draw(); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, []);
  const links = t.nav.map(([h, name, colour], i) => <Link key={h} href={to(h)} data-colour={colour} aria-current={here === h ? 'location' : undefined} style={{ '--c': `var(--${colour})`, '--i': i }} onClick={() => setOpen(false)}>{name}</Link>);
  return (
    <div lang={lang} dir={c.dir} className={`${head.variable} ${text.variable} ${s.page}`}>
      <a href="#main" className={`${s.skip} ${s.button}`}>{c.skip}</a>
      <header className={s.bar}>
        <Link href={c.home} className={s.logo}><Logo /></Link>
        <nav ref={nav} className={s.nav} aria-label={t.menu}>{links}<i className={s.pill} aria-hidden /></nav>
        {page !== 'login' && <Link href="/login" className={s.signIn}>{c.signIn}</Link>}
        {page !== 'register' && <Link href={REGISTER} className={`${s.button} ${s.barGo}`}>{t.registerShort}</Link>}
        <button ref={button} type="button" className={s.burger} aria-expanded={open} aria-controls="menu" aria-label={open ? t.close : t.menu} onClick={() => setOpen(!open)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d={open ? 'M5 5l14 14M19 5L5 19' : 'M3 6h18M3 12h18M3 18h18'} /></svg></button>
        <nav id="menu" hidden={!open} className={s.menu} aria-label={t.menu}>{links}{page !== 'login' && <Link href="/login" style={{ '--c': '#fff', '--i': links.length }}>{c.signIn}</Link>}{page !== 'register' && <Link href={REGISTER} style={{ '--c': 'var(--pink)', '--i': links.length + 1 }}>{t.register}</Link>}</nav>
      </header>
      {children}
      <footer ref={foot} className={s.foot}>
        {!page && <div className={s.end}>
          <h2 className={s.title}>{t.end.map((x) => <span key={x}>{x} </span>)}</h2>
          <div className={s.pile} aria-hidden>{PILE.map(([Card, colour, turn, wait]) => <div key={colour} style={{ '--turn': `${turn}deg`, '--from': Card === CardStamps ? 1 : -1, '--wait': wait }}><Card colour={colour} /></div>)}</div>
          <Link href={REGISTER} className={s.button}>{t.register}</Link><p>{t.endNote}</p>
        </div>}
        <div className={s.footGrid}>
          <p className={s.photoNote}>{t.photoNote}</p>
          {t.foot.map(([title, list]) => <div key={title}><h2>{title}</h2><ul>{list.map(([h, name]) => <li key={name}><Link href={to(h)}>{name}</Link></li>)}</ul></div>)}
        </div>
        <Wordmark />
      </footer>
    </div>
  );
}
