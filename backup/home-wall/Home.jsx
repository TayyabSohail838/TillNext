'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import CardWheel from '@/components/card-wheel/CardWheel.jsx';
import { cards, cardsUr } from '@/components/card-wheel/cards.jsx';
import { copy } from '@/components/landing/copy.js';
import { home } from './copy.js';
import Intro from './Intro.jsx';
import Shell, { registerPath, useAway } from './Shell.jsx';
import Wall from './Wall.jsx';
import s from './home.module.css';

function Filter({ t, shown, show, setShow }) {
  const [open, setOpen] = useState(false), box = useRef(null), button = useRef(null);
  useAway(open, () => setOpen(false), box, button);
  return (
    <div ref={box} className={s.filter} data-in={shown || undefined}>
      <div id="groups" hidden={!open} className={s.chips} role="group" aria-label={t.filter}>{Object.entries(t.groups).map(([k, name]) => <button key={k} type="button" className={s.chip} aria-pressed={show === k} onClick={() => setShow(k)}>{name}</button>)}</div>
      <button ref={button} type="button" className={s.dome} aria-expanded={open} aria-controls="groups" onClick={() => setOpen(!open)}>{open ? t.close : t.filter}</button>
    </div>
  );
}

export default function Home({ lang }) {
  const t = home[lang], track = useRef(null), [begun, setBegun] = useState(false), [show, setShow] = useState('all'), [pastWall, setPastWall] = useState(false);
  useEffect(() => { // past the wall there is nothing to filter
    const o = new IntersectionObserver(([e]) => setPastWall(e.isIntersecting), { rootMargin: '99999px 0px 0px 0px' });
    o.observe(document.getElementById('deck'));
    return () => o.disconnect();
  }, []);
  return (
    <Shell lang={lang} shown={begun} skip={<Link href={registerPath(lang)} className="skip btn btn-genda">{t.register}</Link>}>
      {(go) => (
        <main>
          <h1 className="sr-only">{copy[lang].title}</h1>
          <p className="sr-only">{t.lead}</p>
          <Wall lang={lang} open={begun} show={show} track={track} label={t.wall} />
          <Intro t={t} out={begun} onLeave={() => setBegun(true)} />
          <div ref={track} className={s.track} />
          <Filter t={t} shown={begun && !pastWall} show={show} setShow={setShow} />
          <div id="deck" className="relative"><CardWheel title={t.deck} cards={lang === 'ur' ? cardsUr : cards} plain /></div>
          <section className={s.last}>
            <h2 className={s.big}><span>{t.titleTop}</span> <span className={s.slant}>{t.titleEnd}</span></h2>
            <p className={s.lead}>{t.formLead}</p>
            <Link href={registerPath(lang)} onClick={go} className={s.pill}>{t.register}</Link>
          </section>
        </main>
      )}
    </Shell>
  );
}
