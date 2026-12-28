'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { copy } from '@/components/landing/copy.js';
import { home } from './copy.js';
import { AwayScreen, BackScreen, CardScreen, Phone, RemindScreen, Screen, SheetScreen, StaffScreen, StepsScreen } from './Screens.jsx';
import Shell, { registerPath } from './Shell.jsx';
import { CardInitial, CardStamps, Down, Plus, Shape, Tick } from './Shapes.jsx';
import s from './home.module.css';

const PAIRS = [['#1f1d1d', 'var(--pink)'], ['#14453d', 'var(--yellow)'], ['#7d1a38', 'var(--peach)'], ['#1d3a70', 'var(--mint)'], ['#43285f', 'var(--lilac)']];
const LOOKS = [['yellow', BackScreen], ['pink', AwayScreen], ['peach', RemindScreen], ['lilac', StaffScreen], ['mint', SheetScreen]];

// A headline whose lines rise into place the first time they are seen.
const Lines = ({ as: Tag = 'h2', className = '', children }) => <Tag className={`${s.title} ${className}`} data-rise>{children.map((x, i) => <span key={i} className={s.row}><span style={{ '--i': i }}>{x}</span></span>)}</Tag>;

function Box({ t, i, colour, photo, shape, id }) {
  const [open, setOpen] = useState(false), [title, lead, more] = t.boxes[i];
  return (
    <article id={id} className={s.box} data-shape={shape} style={{ background: `var(--${colour})` }}>
      <div className={s.boxText}><h3>{title}</h3>
        <div><p>{lead}</p><p id={`more-${i}`} hidden={!open} className={s.extra}>{more}</p>
          <button type="button" className={s.read} aria-expanded={open} aria-controls={`more-${i}`} onClick={() => setOpen(!open)}><Plus />{open ? t.less : t.more}</button></div></div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className={s.photo}><img src={`/shops/${photo}.webp`} alt="" loading="lazy" width="480" height="738" /></div>
    </article>
  );
}

// One photo in four strips. Scrolling lifts them apart and brings the phone up.
function Steps({ t, lang, qr }) {
  const track = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const draw = () => { frame = 0; const r = track.current.getBoundingClientRect(); track.current.style.setProperty('--p', Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))).toFixed(4)); };
    const ask = () => { frame ||= requestAnimationFrame(draw); };
    draw(); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, []);
  return (
    <section id="how" ref={track} className={s.steps3}>
      <div className={s.stage}>
        <div className={s.strips} aria-hidden>{[0, 1, 2, 3].map((i) => <i key={i} style={{ '--n': i, '--m': lang === 'ur' ? 3 - i : i }}><b /></i>)}</div>
        <h2 className={s.scene}>{t.scene.map((x) => <span key={x}>{x} </span>)}</h2>
        <div className={s.after}><p className={s.title}><span>{t.scan[0]}</span><br /><span>{t.scan[1]}</span> <Shape of="bean" icon="clock" colour="sky" /><br /><span>{t.scan[2]}</span></p><p className={s.body}>{t.scanText}</p></div>
        <Phone className={s.stepsPhone}><StepsScreen lang={lang} qr={qr} /></Phone>
      </div>
    </section>
  );
}

export default function Home({ lang, qr }) {
  const t = home[lang], c = copy[lang], rail = useRef(null), hero = useRef(null), [pair, setPair] = useState(0);
  useEffect(() => { // hide what is still below the fold, show it on the way down
    const o = new IntersectionObserver((all) => all.forEach((e) => { if (e.isIntersecting) { e.target.removeAttribute('data-wait'); o.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('[data-rise]').forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) { el.setAttribute('data-wait', ''); o.observe(el); } });
    return () => o.disconnect();
  }, []);
  useEffect(() => { // the two cards in the opening drift apart
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const draw = () => { frame = 0; if (scrollY < innerHeight * 1.2) hero.current.style.setProperty('--s', (scrollY / innerHeight).toFixed(3)); };
    const ask = () => { frame ||= requestAnimationFrame(draw); };
    addEventListener('scroll', ask, { passive: true });
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', ask); };
  }, []);
  const [dark, light] = PAIRS[pair];
  return (
    <Shell lang={lang}>
      <main id="main">
        <section className={s.hero}>
          <h1 className={s.title}>{t.hero[0].map((x) => <span key={x} className={s.first}>{x} </span>)}<span className={s.second}>{t.hero[1]}</span></h1>
          <div ref={hero} className={s.pair}><div><CardStamps /></div><div><CardInitial /></div></div>
          <Link href={registerPath(lang)} className={s.button}>{t.register}</Link>
        </section>

        <section className={s.tap}>
          <div className={s.tapText}>
            <Lines className={s.medium}>{[t.tap[0], t.tap[1], t.tap[2], <>{t.tap[3]} <Shape icon="T" colour="pink" /> {t.tap[4]}</>]}</Lines>
            <p className={s.body}>{t.tapText}</p>
            <a href="#how" className={s.button}>{t.tapGo}</a>
            <div className={s.ticker}><ul>{[...t.ticks, ...t.ticks].map((x, i) => <li key={i} aria-hidden={i >= t.ticks.length || undefined}><Tick />{x}</li>)}</ul></div>
          </div>
          <div className={s.hold} data-rise>
            <svg viewBox="0 0 300 420" preserveAspectRatio="none" className={s.scallop} aria-hidden><path d="M0 0H300c0 34-22 52-46 60 60 10 60 90 0 100 60 10 60 90 0 100 60 10 60 90 0 100 24 8 46 26 46 60H0c0-34 22-52 46-60-60-10-60-90 0-100-60-10-60-90 0-100-60-10-60-90 0-100C22 52 0 34 0 0z" fill="var(--orchid)" /><path d="M20 12H280M20 408H280" stroke="#a45fa0" strokeWidth="1.500" strokeDasharray="5 4" /></svg>
            <div className={s.hand}><Screen className={s.upScreen}><div className={s.notchGap} /><CardScreen lang={lang} count={5} list /></Screen>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/site/hand-up.webp" alt="" width="1000" height="1381" loading="lazy" /></div>
          </div>
        </section>

        <section className={s.stairs}>
          <Lines>{[t.stairs[0], <>{t.stairs[1]} <Shape of="bean" icon="cup" colour="mint" /></>, <>{t.stairs[2]} <Shape of="ticket" icon="scissors" colour="peach" /></>, <>{t.stairs[3]} <Shape of="arch" icon="cake" colour="lilac" /></>, t.stairs[4]]}</Lines>
          <div className={s.stairsText}><p className={s.body}>{t.stairsText}</p><Link href={registerPath(lang)} className={s.button}>{t.register}</Link></div>
        </section>

        <section className={s.easy}>
          <Lines>{[t.easy]}</Lines><p className={s.body}>{t.easyText}</p>
          <svg width="0" height="0" className="absolute" aria-hidden><clipPath id="bean" clipPathUnits="objectBoundingBox"><path d="M.3 0c.08 0 .15.03.2.1C.55.03.62 0 .7 0A.3.3 0 0 1 1 .3v.4A.3.3 0 0 1 .7 1C.62 1 .55.97.5.9.45.97.38 1 .3 1A.3.3 0 0 1 0 .7V.3A.3.3 0 0 1 .3 0z" /></clipPath></svg>
          <div className={s.boxes}>
            <Box t={t} i={0} colour="mint" photo="chai" shape="bean" /><Box t={t} i={1} colour="lilac" photo="perfume" shape="arch" id="price" /><Box t={t} i={2} colour="peach" photo="cafe" shape="tall" />
          </div>
        </section>

        <section className={s.prize}>
          <div className={s.prizeText}><Lines>{[t.prize[0], <><Shape of="ticket" icon="gift" colour="yellow" /> {t.prize[1]}</>, t.prize[2]]}</Lines>
            <p className={s.body}>{t.prizeText}</p><Link href={registerPath(lang)} className={s.button}>{t.register}</Link><p className={s.note}>{t.prizeNote}</p></div>
          <div className={s.archway} data-rise><div className={s.arm}><Screen className={s.armScreen}><CardScreen lang={lang} count={8} colour="#14453d" list /></Screen>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/hand-arm.webp" alt="" width="900" height="1595" loading="lazy" /></div></div>
        </section>

        <section id="glance" className={s.glance}>
          <Lines>{[t.glance]}</Lines><p className={s.note}>{t.example}</p>
          <div ref={rail} className={s.rail} tabIndex={0} role="region" aria-label={t.glance}>
            {LOOKS.map(([colour, Look], i) => <article key={colour} className={s.look} style={{ '--c': `var(--${colour})` }}><h3>{t.looks[i][0]}</h3><p>{t.looks[i][1]}</p><Phone tone={i === 2 ? '#efe9e2' : '#f4f3f3'}><Look lang={lang} /></Phone></article>)}
          </div>
        </section>

        <Steps t={t} lang={lang} qr={qr} />

        <section id="colours" className={s.style}>
          <Lines>{[t.style[0], <>{t.style[1]} <Shape of="ticket" icon="colours" colour="pink" /> {t.style[2]}</>]}</Lines>
          <div className={s.choice}>
            <div key={`a${pair}`}><CardInitial colour={dark} /></div>
            <button type="button" className={s.swap} aria-label={t.swap} onClick={() => setPair((pair + 1) % PAIRS.length)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5" /></svg></button>
            <div key={`b${pair}`}><CardStamps colour={light} ink={pair ? dark : undefined} /></div>
          </div>
          <p className={s.body}>{t.styleText}</p>
          <Link href={registerPath(lang)} className={s.button}>{t.register}</Link>
        </section>

        <section id="faq" className={s.faq}>
          <h2 className={`${s.title} ${s.medium}`}>{t.faqTitle}</h2>
          <div>{[t.costQ, ...c.faq].map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}<Down /></summary><p>{a}</p></details>)}</div>
        </section>
      </main>
    </Shell>
  );
}
