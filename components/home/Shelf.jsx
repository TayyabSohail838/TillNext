'use client';
import { memo, useEffect, useRef, useState } from 'react';
import { copy } from '@/components/landing/copy.js';
import { Tick } from './Shapes.jsx';
import s from './home.module.css';

// What a shop gets: five boxes, three times over, standing in a ring. Scrolling through the section turns the ring round once.
// The box at the front turns to its cover, and so does one under the mouse. The words below say what the open one is.
const ticks = (n) => Array.from({ length: 5 }, (_, i) => <i key={i} data-on={i < n || undefined}>{i < n && <Tick />}</i>);
const COVERS = [ // colour of the box, colour of its words, and what is on its cover. The names and words are in copy.js, in the same order.
  ['#f1e6cf', '#1f36c7', ({ c, t, qr }) => <div className={s.artSign}><b>{c.shop}</b><div dangerouslySetInnerHTML={{ __html: qr }} /><p>{t.stepsHead}</p></div>],
  ['#0e4b40', '#f3e9cb', ({ c, t }) => <div className={s.artCard}><b>{c.shop}</b><p>{c.customer}</p><div>{ticks(3)}</div><p>{t.kitLeft}</p></div>],
  ['#ff6a3a', '#1a0f0c', ({ c, t, qr }) => <div className={s.artScan}><div dangerouslySetInnerHTML={{ __html: qr }} /><b>{c.customer}</b><p>{t.confirm}</p></div>],
  ['#ffd84a', '#7d1a38', ({ c }) => <div className={s.artGift}><b>{c.reward}</b><div>{ticks(5)}</div></div>],
  ['#6d1531', '#ffcbb8', ({ c }) => <div className={s.artDash}><b>23</b><p>{c.dash(23).replace(/^23 /, '')}</p><div>{Array.from({ length: 36 }, (_, i) => <i key={i} data-on={i < 23 || undefined} />)}</div></div>],
];
const COUNT = COVERS.length * 3, STEP = 360 / COUNT, OUT = 2; // OUT: from the middle of the ring to the middle of a box, in box widths
const wrap = (n) => ((n % COUNT) + COUNT) % COUNT, short = (n) => { const d = wrap(n); return d > COUNT / 2 ? d - COUNT : d; };
const ringAt = (at) => `translateZ(calc(var(--cover) * ${-OUT - .5})) rotateY(${(-at * STEP).toFixed(3)}deg)`;
const put = (r, turn, push) => `translateZ(calc(var(--cover) * ${r.toFixed(3)})) rotateY(${turn}deg) translateZ(calc(var(--cover) * ${push.toFixed(3)}))`;
const cos = (steps) => Math.cos(steps * STEP * Math.PI / 180), NEAR = 3; // only the NEAR boxes on each side of the front one can open where they are

const START = { transform: ringAt(0) }; // always the same object, so React never writes over the scroll

// aside: how many steps an open box is from the front. It faces the visitor and comes out past the box in front of it.
const Box = memo(function Box({ i, open, aside, t, lang, qr }) {
  const [ground, ink, Art] = COVERS[i % COVERS.length], [name, tag] = t.kit[i % COVERS.length], r = OUT + .36, cover = <><b>{name}</b><Art c={copy[lang]} t={t} qr={qr} /><span>{tag}</span></>;
  const stand = open ? put(r, -aside * STEP, aside ? Math.max(0, (OUT + .5) * cos(Math.abs(aside) - 1) - r * cos(aside)) + .2 : .2) : put(OUT, 90, 0);
  return (
    <div data-box={i} className={s.tape} style={{ transform: `rotateY(${i * STEP}deg) ${stand}`, '--ground': ground, color: ink }}>
      <div className={s.coverFace}>{cover}</div>
      <div className={s.sideFace}><i /><b>{name}</b><small lang="en">TillNext</small></div>
      <div className={`${s.coverFace} ${s.backFace}`}>{cover}</div>
      <div className={s.innerFace} />
    </div>);
});

export default function Shelf({ t, lang, qr }) {
  const track = useRef(null), area = useRef(null), ring = useRef(null), mouse = useRef({}), wait = useRef(0), go = useRef(null);
  const [{ front, over }, set] = useState({ front: 0, over: null }), [spoken, speak] = useState(false), open = over ?? front, [name, , line] = t.kit[open % COVERS.length];
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0, idle = 0, at = 0, goal = 0, scrolled = 0, spun = 0, shown = 0, last = 0;
    const draw = (now) => {
      frame = 0;
      if (!ring.current) return; // the visitor has just left the page
      const gap = goal - at, dt = Math.min(50, now - last || 16); last = now;
      at = still || Math.abs(gap) < .002 ? goal : at + gap * (1 - Math.exp(-dt / 110));
      ring.current.style.transform = ringAt(at);
      const n = wrap(Math.round(at));
      if (n !== shown) { shown = n; set({ front: n, over: null }); }
      if (at !== goal) frame = requestAnimationFrame(draw);
    };
    const ask = () => { if (!frame) { last = 0; frame = requestAnimationFrame(draw); } };
    const scroll = () => {
      if (!track.current) return;
      const r = track.current.getBoundingClientRect(), room = r.height - innerHeight, p = still || room < 9 ? 0 : Math.min(1, Math.max(0, -r.top / room));
      if (p * COUNT === scrolled) return;
      scrolled = p * COUNT; goal = scrolled + spun; clearTimeout(wait.current); clearTimeout(idle);
      idle = setTimeout(() => { goal = Math.round(goal); ask(); }, 140); // when the scrolling stops, a box comes to rest at the front
      ask();
    };
    go.current = (by) => { clearTimeout(idle); clearTimeout(wait.current); const to = Math.round(goal) + by; spun += by; goal = to; set((v) => ({ ...v, over: null })); speak(true); ask(); };
    go.current.to = (i) => go.current(short(i - Math.round(goal)));
    scroll(); addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll);
    return () => { cancelAnimationFrame(frame); clearTimeout(idle); clearTimeout(wait.current); removeEventListener('scroll', scroll); removeEventListener('resize', scroll); };
  }, []);
  const box = (e) => { const el = e.target.closest('[data-box]'); return el ? +el.dataset.box : -1; };
  // An open box is thinner or wider than a closed one, so its edge can end up under the mouse. It stays open until the mouse has clearly left it.
  const near = (e) => { const at = mouse.current.at; return at && over !== null && Math.hypot(e.clientX - at.x, (e.clientY - at.y) / 3) < area.current.offsetHeight * .1; };
  const move = (e) => { // boxes also pass under a mouse that is standing still, so only a mouse that really moved can open one
    const m = mouse.current, far = Math.hypot(e.clientX - (m.x ?? -99), e.clientY - (m.y ?? -99));
    if (e.pointerType !== 'mouse' || far < 3) return;
    Object.assign(m, { x: e.clientX, y: e.clientY });
    const i = near(e) ? open : box(e);
    if (i === m.over) return;
    m.over = i; clearTimeout(wait.current);
    if (i >= 0) wait.current = setTimeout(() => { if (i !== open) m.at = { x: m.x, y: m.y }; set((v) => (Math.abs(short(i - v.front)) > NEAR ? v : { ...v, over: i === v.front ? null : i })); }, 70);
  };
  const leave = () => { Object.assign(mouse.current, { over: undefined, at: undefined }); clearTimeout(wait.current); set((v) => (v.over === null ? v : { ...v, over: null })); };
  const lift = (e) => { const m = mouse.current, by = e.clientX - (m.down ?? e.clientX); m.down = undefined; m.swiped = e.pointerType !== 'mouse' && Math.abs(by) > 36; if (m.swiped) go.current(-Math.sign(by)); };
  const press = (e) => { const i = near(e) ? open : box(e); if (i >= 0 && !mouse.current.swiped) go.current.to(i); Object.assign(mouse.current, { swiped: false, at: undefined, over: i }); };
  const arrow = (by, label, d) => <button type="button" className={s.turn} aria-label={label} onClick={() => go.current(by)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg></button>;
  return (
    <section id="kit" ref={track} className={s.crew}><div className={s.crewStage}>
      <div className={s.crewHead}><h2>{t.kitTitle}</h2><p>{t.kitHint}</p></div>
      <div ref={area} className={s.shelf} aria-hidden onPointerMove={move} onPointerLeave={leave} onPointerDown={(e) => { mouse.current.down = e.clientX; }} onPointerUp={lift} onPointerCancel={() => { mouse.current.down = undefined; }} onClick={press}>
        <div ref={ring} className={s.row3d} style={START}>{Array.from({ length: COUNT }, (_, i) => <Box key={i} i={i} open={i === open} aside={i === open ? short(i - front) : 0} t={t} lang={lang} qr={qr} />)}</div>
      </div>
      <div className={s.crewText}>{arrow(-1, t.before, 'M19 12H5M11 6l-6 6 6 6')}<div aria-live={spoken ? 'polite' : 'off'}><h3>{name}</h3><p>{line}</p></div>{arrow(1, t.next, 'M5 12h14M13 6l6 6-6 6')}</div>
    </div></section>
  );
}
