'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import '@/components/landing/landing.css';
import { copy } from '@/components/landing/copy.js';
import { home } from './copy.js';
import { text, wide } from './font.js';
import s from './home.module.css';

// Closes an open panel on a press outside it or on Escape.
export function useAway(open, close, box, button) {
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (!box.current.contains(e.target)) close(); };
    const key = (e) => { if (e.key === 'Escape') { close(); button.current.focus(); } };
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', key); };
  }); // eslint-disable-line react-hooks/exhaustive-deps
}


export const registerPath = (lang) => (lang === 'ur' ? '/ur/register' : '/register');

function Menu({ lang, open, setOpen, go }) {
  const c = copy[lang], t = home[lang], box = useRef(null), button = useRef(null), how = lang === 'ur' ? '/ur/how' : '/how', close = () => setOpen(false);
  useAway(open, close, box, button);
  return (
    <div ref={box} className="relative">
      <button ref={button} type="button" className={s.box} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? t.close : t.menu}
        <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d={open ? 'M2 3l8 7 8-7M2 17l8-7 8 7' : 'M1 6.5l9 7 9-7'} /></svg></button>
      <nav id="menu" hidden={!open} className={s.menu} aria-label={t.menu}>
        <Link href={how}>{t.how}</Link><Link href={`${how}#price`}>{t.price}</Link>
        <Link href={lang === 'ur' ? '/' : '/ur'} lang={c.otherCode}>{c.other}</Link><Link href="/login">{c.signIn}</Link>
        <div className={s.offer}><span>{t.perMonth}</span><Link href={registerPath(lang)} onClick={go}>{t.registerShort}</Link></div>
        <Link href={how} className={s.reel}><svg viewBox="0 0 16 16" className="mb-1 size-4 rtl:-scale-x-100" fill="currentColor" aria-hidden><path d="M2 1v14l12-7z" /></svg><span>{t.watch}</span></Link>
      </nav>
    </div>
  );
}


// What the home page and the registration page share: header, menu, footer, and
// the fade to black on the way to the registration page.
export default function Shell({ lang, skip, shown = true, action, children }) {
  const c = copy[lang], t = home[lang], router = useRouter(), [menu, setMenu] = useState(false), [leaving, setLeaving] = useState(false);
  const go = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return; // the browser's own way
    const to = e.currentTarget.getAttribute('href');
    e.preventDefault(); setMenu(false); setLeaving(true);
    setTimeout(() => router.push(to), 380);
  };
  return (
    <div lang={lang} dir={c.dir} className={`landing ${wide.variable} ${text.variable} ${s.page}`}>
      {skip}
      <header className={s.bar} data-in={shown || undefined}>
        <Link href={c.home} className={`${s.box} ${s.logo}`} lang="en" translate="no">TillNext</Link>
        <Menu lang={lang} open={menu} setOpen={setMenu} go={go} />
        {action === 'signIn' ? <Link href="/login" className={`${s.box} ${s.go} ms-auto`}>{c.signIn}</Link>
          : <Link href={registerPath(lang)} onClick={go} className={`${s.box} ${s.go} ms-auto`} aria-label={t.register}>{t.registerShort}</Link>}
      </header>
      <div className={s.veil} data-on={menu || undefined} />
      {typeof children === 'function' ? children(go) : children}
      <footer className={s.foot}><span lang="en" translate="no" className="font-display text-lg font-bold text-white">TillNext</span><Link className="inline-flex min-h-11 items-center underline" href={lang === 'ur' ? '/privacy?lang=ur' : '/privacy'}>{c.privacy}</Link></footer>
      <div className={s.black} data-on={leaving || undefined} />
    </div>
  );
}
