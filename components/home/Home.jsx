'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { copy } from '@/components/landing/copy.js';
import { home } from './copy.js';
import { AwayScreen, BackScreen, CardScreen, HomeLine, Phone, RemindScreen, ReturnScreen, Screen, Status, SheetScreen, StaffScreen, StepsScreen } from './Screens.jsx';
import Deck from './Deck.jsx';
import Shelf from './Shelf.jsx';
import Shell, { REGISTER } from './Shell.jsx';
import { CardInitial, CardStamps, Down, Plus, Shape, Tick } from './Shapes.jsx';
import s from './home.module.css';

const PAIRS = [['#1f1d1d', 'var(--pink)'], ['#14453d', 'var(--yellow)'], ['#7d1a38', 'var(--peach)'], ['#1d3a70', 'var(--mint)'], ['#43285f', 'var(--lilac)']];
// The colour of each panel, its screen, and the colour of the words where the panel is dark.
const LOOKS = [['#2a4bff', BackScreen, '#fff'], ['#ffb59e', AwayScreen], ['#0e4b40', RemindScreen, '#f6f1e4'], ['#d7f04a', StaffScreen], ['#a9d4ff', SheetScreen]];

// Every photo is saved at a few widths, so a phone never downloads the desktop one.
const sizesOf = (name, full, ...widths) => [...widths.map((w) => `/site/${name}-${w}.webp ${w}w`), `/site/${name}.webp ${full}w`].join(', ');

// A headline whose lines rise into place the first time they are seen.
const Lines = ({ as: Tag = 'h2', className = '', children }) => <Tag className={`${s.title} ${className}`} data-rise>{children.map((x, i) => <span key={i} className={s.row}><span style={{ '--i': i }}>{x}</span></span>)}</Tag>;

// Under each of the two cards in the opening lie more, in the same place and at the same angle. When the top one flies out, the next follows it.
// Lowest first: its side, its look, and how much later than the top card it goes.
const UNDER = [['left', CardInitial, '#5b2f86', .27], ['right', CardStamps, '#1fe26c', .18], ['left', CardInitial, '#2a4bff', .18], ['right', CardStamps, '#ffe600', .09], ['left', CardInitial, '#8f1d3f', .09]];
const Under = () => UNDER.map(([side, Card, colour, wait]) => <div key={colour} className={`${s[side]} ${s.under}`} style={{ '--wait': wait }} aria-hidden><Card colour={colour} /></div>);

// The section stops while customers return. Each stretch of scroll sends the T in the headline over to the next one who came back.
const PAUSE = 2, REST = .6; // the top row fills, the page rests a moment, then the bottom row starts
function Tap({ t, lang }) {
  const track = useRef(null), area = useRef(null), stamps = useRef([]), order = home[lang].returned, [count, setCount] = useState(order.length);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = area.current, hold = el.querySelector(`.${s.hold}`), from = el.querySelector(`.${s.shape}`), slots = el.querySelectorAll(`.${s.mini} i`);
    const between = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
    let frame = 0, was;
    const draw = () => {
      frame = 0;
      if (!track.current) return; // the visitor has just left the page
      const r = track.current.getBoundingClientRect(), bar = parseFloat(getComputedStyle(el).top);
      const up = between(r.top, innerHeight * .8, bar).toFixed(4);
      if (up !== was) hold.style.setProperty('--up', was = up);
      // Each stamp is in the air for four fifths of its stretch and rests for the last fifth.
      let x = between(bar - r.top, 0, (r.height - el.offsetHeight) * .94) * (order.length + REST);
      x = x > PAUSE ? Math.max(PAUSE, x - REST) : x;
      const k = Math.min(order.length - 1, Math.floor(x)), f = Math.min(1, (x - k) / .8), on = f >= 1;
      setCount(k + (on ? 1 : 0));
      const flying = f > .02 && !on ? order[k] : [];
      stamps.current.forEach((fly, i) => { fly.style.visibility = i < flying.length ? 'visible' : 'hidden'; });
      if (!flying.length) return;
      const o = el.getBoundingClientRect(), a = from.getBoundingClientRect(), g = f * f * (3 - 2 * f), wide = parseFloat(getComputedStyle(from).width); // the T itself may still be growing in
      const lands = flying.map((n) => slots[n].getBoundingClientRect());
      lands.forEach((b, i) => {
        const fly = stamps.current[i];
        const at = (k, n) => a[k] + a[n] / 2 + (b[k] + b[n] / 2 - a[k] - a[n] / 2) * g, arc = Math.sin(Math.PI * g);
        const size = wide + (b.width - wide) * g + arc * wide * (i ? .3 : .6);
        fly.style.setProperty('--f', g.toFixed(4));
        fly.style.transform = `translate(${at('left', 'width') - o.left - 50}px, ${at('top', 'height') - o.top - 50 - arc * innerHeight * (i ? -.08 : .1)}px) rotate(${(arc * (i ? 14 : -18)).toFixed(1)}deg) scale(${(size / 100).toFixed(4)})`;
      });
    };
    const ask = () => { frame ||= requestAnimationFrame(draw); };
    ask(); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, [order]);
  return (
    <section ref={track} className={s.tapTrack}><div ref={area} className={s.tap}>
      <div className={s.tapText}>
        <Lines className={s.medium}>{[t.tap[0], t.tap[1], t.tap[2], <>{t.tap[3]} <Shape icon="T" colour="pink" /> {t.tap[4]}</>]}</Lines>
        <p className={s.body}>{t.tapText}</p>
        <a href="#how" className={s.button}>{t.tapGo}</a>
        <div className={s.ticker}><ul>{[...t.ticks, ...t.ticks, ...t.ticks, ...t.ticks].map((x, i) => <li key={i} aria-hidden={i >= t.ticks.length || undefined}><Tick />{x}</li>)}</ul></div>
      </div>
      <div className={s.hold} data-nod={count && count % 2 ? 'a' : 'b'}>
        <svg viewBox="0 0 300 420" preserveAspectRatio="none" className={s.scallop} aria-hidden><path d="M0 0H300c0 34-22 52-46 60 60 10 60 90 0 100 60 10 60 90 0 100 60 10 60 90 0 100 24 8 46 26 46 60H0c0-34 22-52 46-60-60-10-60-90 0-100-60-10-60-90 0-100-60-10-60-90 0-100C22 52 0 34 0 0z" fill="var(--orchid)" /><path d="M20 12H280M20 408H280" stroke="#a45fa0" strokeWidth="1.500" strokeDasharray="5 4" /></svg>
        <div className={s.hand}><Screen className={s.upScreen}><Status /><ReturnScreen lang={lang} back={order.slice(0, count).flat()} /><HomeLine /></Screen>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img srcSet={sizesOf('hand-iphone', 1000, 560)} sizes="min(60vw, 33rem)" src="/site/hand-iphone.webp" alt="" width="1000" height="1381" loading="lazy" decoding="async" /></div>
      </div>
      {[0, 1].map((i) => <div key={i} ref={(e) => { if (e) stamps.current[i] = e; }} className={s.fly} aria-hidden><b>T</b><Tick /></div>)}
    </div></section>
  );
}

function Box({ t, i, colour, photo, shape, id }) {
  const [open, setOpen] = useState(false), [title, lead, more] = t.boxes[i];
  return (
    <article id={id} className={s.box} data-shape={shape} style={{ background: `var(--${colour})` }}>
      <div className={s.boxText}><h3>{title}</h3>
        <div><p>{lead}</p><p id={`more-${i}`} hidden={!open} className={s.extra}>{more}</p>
          <button type="button" className={s.read} aria-expanded={open} aria-controls={`more-${i}`} onClick={() => setOpen(!open)}><Plus />{open ? t.less : t.more}</button></div></div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className={s.photo}><img srcSet={[480, 840].map((w) => `/site/${photo}-${w}.webp ${w}w`).join(', ')} sizes="(max-width: 767px) 72vw, 30vw" src={`/site/${photo}-840.webp`} alt="" loading="lazy" decoding="async" /></div>
    </article>
  );
}

// Writes how far a tall section has been scrolled, 0 to 1, into --p. Only the parts that move get it: --p is not inherited,
// so the browser leaves everything inside them alone while the page scrolls.
function useTrack(moving, move) {
  const track = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const parts = moving ? track.current.querySelectorAll(moving) : [], was = {};
    let frame = 0, last;
    const draw = () => {
      frame = 0;
      if (!track.current) return;
      const r = track.current.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))).toFixed(5);
      if (p !== last || (move && was.width !== innerWidth) || (move && was.height !== innerHeight)) { last = p; parts.forEach((e) => e.style.setProperty('--p', p)); move?.(track.current, +p, was); } // nothing to repaint while the section is off screen
    };
    const ask = () => { frame ||= requestAnimationFrame(draw); };
    draw(); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, [moving, move]);
  return track;
}

// Moves the deck and the five panels. The numbers are worked out here and only what changed is written, so slow phones keep up.
const part = (x, from, length) => Math.min(1, Math.max(0, (x - from) / length)), ease = (x) => x * x * (3 - 2 * x);
const writer = (was) => (e, key, value) => {
  const all = was.text ??= new Map(), k = all.get(e) ?? {};
  if (k[key] === value) return;
  k[key] = value; all.set(e, k);
  if (key[0] === '-') e.style.setProperty(key, value); else e.style[key] = value;
};
// Before the wheel starts, the first ten cards lie loose around the heading: across and down from the middle (1 is the edge), and turn.
const LOOSE = {
  wide: [[-.82, -.6, -14], [-.42, -.72, 9], [.02, -.68, -6], [.44, -.74, 12], [.84, -.56, -10], [-.86, .5, 11], [-.46, .7, -9], [-.03, .74, 7], [.4, .66, -12], [.82, .6, 14]],
  tall: [[-.76, -.8, -12], [-.04, -.84, 7], [.7, -.78, 13], [-.52, -.43, 9], [.46, -.42, -8], [-.5, .47, -10], [.5, .48, 8], [-.74, .84, 12], [.02, .88, -7], [.74, .83, -13]],
};
function moveTour(el, p, was) {
  if (was.width !== innerWidth || was.height !== innerHeight) { // sizes change only with the window
    const of = (e, ...names) => { const c = getComputedStyle(e); return names.map((n) => parseFloat(c.getPropertyValue(n))); }, find = (...c) => [...el.querySelectorAll(c.map((x) => `.${x}`).join(' '))];
    const [deck] = find(s.deck), cards = find(s.perk), [head] = find(s.deckHead);
    Object.assign(was, { width: innerWidth, height: innerHeight, cards, head, looks: find(s.look), marks: find(s.look).map((e) => [...e.querySelectorAll(`.${s.marks} i`)]), apps: find(s.look, s.app),
      size: of(el, '--deck', '--all'), wheel: of(deck, '--step', '--from', '--to', '--lift', '--rows', '--mid'), loose: innerHeight > innerWidth ? LOOSE.tall : LOOSE.wide, small: innerWidth > innerHeight ? .54 : innerHeight < 700 ? .3 : .42, spread: innerWidth < innerHeight && innerHeight < 700 ? 1.12 : 1, half: [deck.offsetWidth / 2, deck.offsetHeight / 2], wide: cards[0].offsetWidth, down: (deck.offsetHeight - head.offsetHeight) / 2, big: of(head, '--big')[0], round: Math.min(48, Math.max(28, innerWidth * .025)) });
  }
  const [deck, all] = was.size, [step, from, to, lift, rows, mid] = was.wheel, { wide, half } = was, r = wide * 3.16;
  const put = writer(was);
  const d = Math.min(1, p * all / deck), rise = ease(rows ? part(d, .03, .1) : part(d, .02, .06)), turn = part(d, .04, .72), spin = rows ? turn + .16 * Math.sin(Math.PI * turn) : part(d, .02, .92), set = rows ? ease(part(d, .78, .12)) : 0;
  put(was.head, 'transform', `translateY(${((1 - rise) * was.down).toFixed(1)}px) scale(${(was.big - rise * (was.big - 1)).toFixed(4)})`);
  was.cards.forEach((e, i) => { // the first ten turn away under the wheel, the second ten settle in rows; a card waits under the wheel until its turn
    const go = i < 10 ? part(d, i < 5 ? 0 : .05 + (9 - i) * (rows ? .008 : .004), i < 5 ? .05 : .06) : 1; // the loose cards fly outwards, the upper five first, and come back on the wheel
    if (i < 10) put(e, 'animationPlayState', go < 1 ? 'running' : 'paused');
    if (go < 1) {
      const [ax, ay, turn] = was.loose[i], out = 1 + go * go * 2.4;
      put(e, 'transform', `translate(${(ax * half[0] * out).toFixed(1)}px, ${(ay * was.spread * half[1] * out - half[1] * (mid / 50 - 1)).toFixed(1)}px) rotate(${(turn * (1 + go * 4)).toFixed(2)}deg) scale(${was.small})`);
      return;
    }
    const first = i < 10, k = first ? 0 : set, a = Math.min(180, Math.max(-180, i * step + from + (to - from) * spin - (first ? set * 70 : 0))), rad = a * Math.PI / 180;
    const x = (1 - k) * r * Math.sin(rad) + k * (i % 5 - 2) * wide * 1.02, y = (1 - k) * (r * (1 - Math.cos(rad)) - lift * wide) + k * (i % 10 < 5 ? -.5 : .5) * wide * 1.36;
    put(e, 'transform', `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${((1 - k) * a).toFixed(2)}deg) scale(${(1 - k * .06).toFixed(4)})`);
  });
  const q = part(p * all, deck, all - deck) * 5.7, go = was.looks.map((_, n) => part(q, n + .45, .7));
  was.looks.forEach((e, n) => {
    const tight = Math.min(1, (1 - go[n]) / .26), round = (tight * was.round).toFixed(1);
    put(e, 'clipPath', `inset(${((1 - go[n]) * 100).toFixed(2)}% calc(${tight.toFixed(4)} * var(--side)) 0 round ${round}px ${round}px 0 0)`);
    if (was.apps[n]) put(was.apps[n], 'transform', `translateY(${((1 - go[n]) * 5).toFixed(3)}em)`);
    if (go[n] > 0) was.marks[n].forEach((m, k) => put(m, 'opacity', (.2 + go[k] * .8).toFixed(2)));
  });
}

// The hand, the phone and the stamps. The same sums are in home.module.css, which shows the finished card when motion is turned off.
const FINGERS = ['thumb', 'index', 'middle', 'ring', 'pinky'];
function moveHand(el, p, was) {
  const all = (...c) => [...el.querySelectorAll(c.map((x) => `.${x}`).join(' '))];
  was.parts ??= { arms: all(s.arm), slide: all(s.slide)[0], shade: all(s.shade)[0], fingers: FINGERS.map((f) => all(s[f])[0]), stamps: [...el.querySelectorAll(`.${s.mini} i`)], lines: [...el.querySelectorAll(`.${s.count} span`)] };
  if (was.width !== innerWidth || was.height !== innerHeight) Object.assign(was, { width: innerWidth, height: innerHeight, away: getComputedStyle(el).getPropertyValue('--away').trim() || '72vw', close: was.parts.fingers.map((e) => parseFloat(getComputedStyle(e).getPropertyValue('--close')) || 0) });
  const { arms, slide, shade, fingers, stamps, lines } = was.parts, put = writer(was), far = (1 - part(p, .4, .32)) ** 2;
  const dip = `translateY(${(Math.sin(part(p, .67, 1 / 9) * Math.PI) * 1.4).toFixed(3)}%)`;
  arms.forEach((e) => put(e, 'transform', dip));
  put(slide, 'transform', `translateX(calc(${far.toFixed(4)} * ${was.away})) rotate(${(3 + far * 22).toFixed(2)}deg)`);
  put(shade, 'opacity', part(p, .66, 1 / 16).toFixed(3));
  const wave = part(p, 0, 1 / 14) * Math.min(1, Math.max(0, (.6 - p) * 8)), hold = part(p, .58, 1 / 7);
  fingers.forEach((e, n) => put(e, 'transform', `rotate(${(Math.sin(p * 38 - n * .9) * wave * 7 + hold * was.close[n]).toFixed(2)}deg)`));
  stamps.forEach((e, k) => put(e, '--on', part(p, .76 + k * .035, 1 / 25).toFixed(3)));
  lines.forEach((e, n) => put(e, 'opacity', (n === 0 || p > .765 + n * .035) && (n === lines.length - 1 || p <= .8 + n * .035) ? '1' : '0'));
}

// First the deck of what a shop gets. Then one phone that stays put: each scroll step wipes a new colour, text and screen over the last.
function Tour({ t, lang }) {
  const track = useTrack(null, moveTour);
  return (
    <div ref={track} className={s.tour}>
      <div className={s.tourStage}>
        <Deck t={t} />
        {LOOKS.map(([colour, Look, words], i) => <article key={colour} className={s.look} style={{ '--n': i, '--c': colour, color: words }}><div className={s.lookText}><h3>{t.looks[i][0]}</h3><p>{t.looks[i][1]}</p>{i === 0 && <p className={s.example}>{t.example}</p>}</div><Phone tone={i === 2 ? '#efe9e2' : '#f4f3f3'}><Look lang={lang} /></Phone>
          <div className={s.marks} aria-hidden>{LOOKS.map((x, k) => <i key={k} style={{ '--n': k }} />)}</div></article>)}
      </div>
    </div>
  );
}

// One photo in four strips. Scrolling lifts them apart and brings the phone up.
function Steps({ t, lang, qr }) {
  const track = useTrack(`.${s.strips} i, .${s.scene}, .${s.after}, .${s.stepsPhone}`);
  return (
    <section id="how" ref={track} className={s.steps3}>
      <div className={s.stage}>
        <div className={s.strips} aria-hidden>{[0, 1, 2, 3].map((i) => <i key={i} style={{ '--n': i }}><picture>
          <source media="(orientation: portrait)" srcSet="/site/salon-tall-680.webp 680w, /site/salon-tall-1000.webp 1000w" sizes="max(100vw, 57vh)" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img srcSet="/site/salon-1100.webp 1100w, /site/salon-1600.webp 1600w, /site/salon-2400.webp 2400w" sizes="max(100vw, 150vh)" src="/site/salon-1600.webp" alt="" loading="lazy" decoding="async" /></picture></i>)}</div>
        <h2 className={s.scene}>{t.scene.map((x) => <span key={x}>{x} </span>)}</h2>
        <div className={s.after}><p className={s.title}><span>{t.scan[0]}</span><br /><span>{t.scan[1]}</span> <Shape of="bean" icon="clock" colour="sky" /><br /><span>{t.scan[2]}</span></p><p className={s.body}>{t.scanText}</p></div>
        <Phone className={s.stepsPhone}><StepsScreen lang={lang} qr={qr} /></Phone>
      </div>
    </section>
  );
}

// The section stops: the empty hand moves its fingers, the phone comes in from the right, and five stamps land on the card.
/* eslint-disable @next/next/no-img-element */
function Prize({ t, lang }) {
  const track = useTrack(null, moveHand), size = { width: 900, height: 1157, alt: '', loading: 'lazy', decoding: 'async', sizes: '(max-width: 767px) 60vw, 34vw' };
  const finger = (f) => <img key={f} src={`/site/grip-${f}.webp`} alt="" loading="lazy" className={`${s.finger} ${s[f]}`} />;
  return (
    <section ref={track} className={s.prize}><div className={s.prizeStage}>
      <div className={s.prizeText}><Lines>{[t.prize[0], <><Shape of="ticket" icon="gift" colour="yellow" /> {t.prize[1]}</>, t.prize[2]]}</Lines>
        <p className={s.body}>{t.prizeText}</p><Link href={REGISTER} className={s.button}>{t.register}</Link><p className={s.note}>{t.prizeNote}</p></div>
      <div className={s.archway}>
        <div className={s.cut}><div className={s.arm}><img srcSet={sizesOf('grip', 900, 560)} src="/site/grip.webp" {...size} />{['index', 'middle', 'ring'].map(finger)}</div></div>
        <div className={s.slide}><div className={s.arm}><Screen className={s.armScreen}><Status /><CardScreen lang={lang} colour="#14453d" /><HomeLine /></Screen><img src="/site/phone-frame.svg" alt="" width="1167" height="2020" loading="lazy" /></div></div>
        <div className={s.cut}><div className={s.arm}><img src="/site/grip-front.webp" {...size} /><img src="/site/grip-shade.webp" alt="" loading="lazy" className={s.shade} />{['thumb', 'pinky'].map(finger)}</div></div>
      </div>
    </div></section>
  );
}
/* eslint-enable @next/next/no-img-element */

export default function Home({ lang, qr }) {
  const t = home[lang], c = copy[lang], hero = useRef(null), [pair, setPair] = useState(0);
  useEffect(() => { // hide what is still below the fold, and play it only once the visitor is looking at it
    const show = (all, o) => all.forEach((e) => { if (e.isIntersecting) { e.target.removeAttribute('data-wait'); o.unobserve(e.target); } });
    const words = new IntersectionObserver(show, { rootMargin: '0px 0px -25% 0px' });
    document.querySelectorAll('[data-rise]').forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) { el.setAttribute('data-wait', ''); words.observe(el); } });
    return () => { words.disconnect(); };
  }, []);
  useEffect(() => { // the two cards in the opening fly out, one to each side
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const parts = hero.current.querySelectorAll(`.${s.left}, .${s.right}`); // --s is not inherited, so what is inside the cards is left alone
    let frame = 0;
    const draw = () => { frame = 0; if (scrollY < innerHeight * 1.2) parts.forEach((e) => e.style.setProperty('--s', (scrollY / innerHeight).toFixed(3))); };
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
          <div ref={hero} className={s.pair}><Under /><div className={s.right}><CardStamps /></div><div className={s.left}><CardInitial /></div></div>
          <Link href={REGISTER} className={s.button}>{t.register}</Link>
        </section>

        <Tap t={t} lang={lang} />

        <section className={s.stairs}>
          <Lines>{[t.stairs[0], <>{t.stairs[1]} <Shape of="bean" icon="cup" colour="mint" /></>, <>{t.stairs[2]} <Shape of="ticket" icon="scissors" colour="peach" /></>, <>{t.stairs[3]} <Shape of="arch" icon="coffee" colour="lilac" /></>, t.stairs[4]]}</Lines>
          <div className={s.stairsText}><p className={s.body}>{t.stairsText}</p><Link href={REGISTER} className={s.button}>{t.register}</Link></div>
        </section>

        <section className={s.easy}>
          <Lines>{[t.easy]}</Lines><p className={s.body}>{t.easyText}</p>
          <svg width="0" height="0" className="absolute" aria-hidden><clipPath id="bean" clipPathUnits="objectBoundingBox"><path d="M.3 0c.08 0 .15.03.2.1C.55.03.62 0 .7 0A.3.3 0 0 1 1 .3v.4A.3.3 0 0 1 .7 1C.62 1 .55.97.5.9.45.97.38 1 .3 1A.3.3 0 0 1 0 .7V.3A.3.3 0 0 1 .3 0z" /></clipPath></svg>
          <div className={s.boxes}>
            <Box t={t} i={0} colour="mint" photo="barber-cut" shape="bean" /><Box t={t} i={1} colour="lilac" photo="cafe-counter" shape="arch" id="price" /><Box t={t} i={2} colour="peach" photo="workshop" shape="tall" />
          </div>
        </section>

        <Prize t={t} lang={lang} />

        <section id="glance" className={s.glance}>
          <Tour t={t} lang={lang} />
        </section>

        <Steps t={t} lang={lang} qr={qr} />

        <Shelf t={t} lang={lang} qr={qr} />

        <section id="colours" className={s.style}>
          <Lines>{[t.style[0], <>{t.style[1]} <Shape of="ticket" icon="colours" fill={light} /> {t.style[2]}</>]}</Lines>
          <div className={s.choice}>
            <div key={`a${pair}`}><CardInitial colour={dark} /></div>
            <button type="button" className={s.swap} aria-label={t.swap} onClick={() => setPair((pair + 1) % PAIRS.length)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5" /></svg></button>
            <div key={`b${pair}`}><CardStamps colour={light} ink={pair ? dark : undefined} /></div>
          </div>
          <p className={s.body}>{t.styleText}</p>
          <Link href={REGISTER} className={s.button}>{t.register}</Link>
        </section>

        <section id="faq" className={s.faq}>
          <h2 className={`${s.title} ${s.medium}`}>{t.faqTitle}</h2>
          <div>{[t.costQ, ...c.faq].map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}<Down /></summary><p>{a}</p></details>)}</div>
        </section>
      </main>
    </Shell>
  );
}
