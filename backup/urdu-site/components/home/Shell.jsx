'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { copy } from '@/components/landing/copy.js';
import { home } from './copy.js';
import { head, text } from './font.js';
import s from './home.module.css';

export const registerPath = (lang) => (lang === 'ur' ? '/ur/register' : '/register');

// What the home page and the registration page share: language strip, header and footer.
export default function Shell({ lang, page = '', children }) {
  const c = copy[lang], t = home[lang], [open, setOpen] = useState(false), button = useRef(null), base = page ? c.home : '';
  const to = (h) => ({ register: registerPath(lang), privacy: lang === 'ur' ? '/privacy?lang=ur' : '/privacy', calc: lang === 'ur' ? '/ur/how' : '/how' })[h] ?? (h[0] === '#' ? `${base}${h}` : h);
  const langs = [['en', `/${page}`, t.strip[0]], ['ur', `/ur${page && `/${page}`}`, t.strip[1]]];
  useEffect(() => {
    if (!open) return;
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); button.current.focus(); } };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [open]);
  const links = t.nav.map(([h, name]) => <Link key={h} href={to(h)} onClick={() => setOpen(false)}>{name}</Link>);
  return (
    <div lang={lang} dir={c.dir} className={`${head.variable} ${text.variable} ${s.page}`}>
      <a href="#main" className={`${s.skip} ${s.button}`}>{c.skip}</a>
      <nav className={s.strip} aria-label={t.language}>{langs.map(([k, h, name]) => <Link key={k} href={h} lang={k} aria-current={k === lang ? 'true' : undefined}>{name}</Link>)}</nav>
      <header className={s.bar}>
        <Link href={c.home} className={s.logo} lang="en" translate="no">TillNext</Link>
        <nav className={s.nav} aria-label={t.menu}>{links}</nav>
        <Link href="/login" className={s.signIn}>{c.signIn}</Link>
        <button ref={button} type="button" className={s.burger} aria-expanded={open} aria-controls="menu" aria-label={open ? t.close : t.menu} onClick={() => setOpen(!open)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d={open ? 'M5 5l14 14M19 5L5 19' : 'M3 6h18M3 12h18M3 18h18'} /></svg></button>
        <nav id="menu" hidden={!open} className={s.menu} aria-label={t.menu}>{links}<Link href={registerPath(lang)} className={s.button}>{t.register}</Link></nav>
      </header>
      {children}
      <footer className={s.foot}>
        <p className={s.photoNote}>{t.photoNote}</p>
        <div className={s.footGrid}>
          <div><Link href={c.home} className={s.logo} lang="en" translate="no">TillNext</Link>
            <Link href={langs[lang === 'ur' ? 0 : 1][1]} className={s.pick}><small>{t.language}</small><b>{langs[lang === 'ur' ? 1 : 0][2]}</b><span lang={c.otherCode}>{c.other}</span></Link></div>
          {t.foot.map(([title, list]) => <div key={title}><h2>{title}</h2><ul>{list.map(([h, name]) => <li key={name}><Link href={to(h)}>{name}</Link></li>)}</ul></div>)}
        </div>
      </footer>
    </div>
  );
}
