'use client';

import { useEffect, useId, useRef } from 'react';
import CardFace from './CardFace.jsx';
import s from './CardWheel.module.css';

const STEP = 13;           // degrees between neighbouring cards
const START = -84.5;       // where the first card waits before the deal
const ENTER = 0.45;        // scroll distances, in screen heights
const PER_CARD = 0.2;
const DEAL = 0.8;
const REST = 0.6;
const HOLD = 0.35;        // with `plain`: how long the headline stands alone on white
const GRID_FROM = 900;     // narrower than this, cards would be too small in a grid

const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

const length = (n, grid) => ENTER + PER_CARD * (n - 1) + (grid ? DEAL + REST : 0.3);

export default function CardWheel({ title, cards, plain = false }) {
  const hold = plain ? HOLD : 0;
  const section = useRef(null), stage = useRef(null), heading = useRef(null), wash = useRef(null), items = useRef([]);
  const goTo = useRef(() => {});
  const uid = useId();

  useEffect(() => {
    const el = section.current, st = stage.current, still = matchMedia('(prefers-reduced-motion: reduce)');
    const n = cards.length;
    let frame = 0, shown = null, size;

    const measure = () => {
      const w = st.clientWidth, h = st.clientHeight, cw = items.current[0].offsetWidth, ch = items.current[0].offsetHeight;
      const grid = w >= GRID_FROM, cols = Math.ceil(n / 2), top = h * 0.19, gap = Math.min(28, w * 0.017);
      const scale = Math.min(1, ((w * 0.93 + gap) / cols - gap) / cw, ((h * 0.95 - top + gap) / 2 - gap) / ch);
      // Right-to-left pages turn the other way, so the start of each title stays uncovered.
      const side = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
      size = { side, h, cw, ch, grid, cols, scale, gap, midY: (top + h * 0.95) / 2 - h / 2 };
      el.style.height = `${h * (1 + hold + length(n, grid))}px`;
    };

    const draw = (p) => {
      if (!heading.current) return;
      const { side, h, cw, ch, grid, cols, scale, gap, midY } = size;
      const enter = ease(clamp(p / ENTER));
      const turn = mix(START, 0, enter) + STEP * (n - 1) * clamp((p - ENTER) / (PER_CARD * (n - 1)));
      const deal = grid ? clamp((p - ENTER - PER_CARD * (n - 1)) / DEAL) : 0;
      const radius = cw * 3.13, drop = h * 0.06;
      heading.current.style.transform = `translateY(${-0.38 * h * enter}px)`;
      if (plain) wash.current.style.opacity = enter;
      items.current.forEach((card, i) => {
        const deg = turn - i * STEP, rad = (deg * Math.PI) / 180;
        const x = radius * Math.sin(rad), y = drop + radius * (1 - Math.cos(rad));
        const near = 0.95 + 0.05 * Math.max(0, 1 - Math.abs(deg) / STEP);
        // The nearest cards land first, so the wheel looks dealt rather than faded.
        const t = ease(clamp(deal * 1.5 - ((n - 1 - i) / n) * 0.5));
        const gx = ((i % cols) - (cols - 1) / 2) * (cw * scale + gap);
        const gy = midY + (Math.floor(i / cols) - 0.5) * (ch * scale + gap);
        card.style.transform = `translate(-50%, -50%) translate(${side * mix(x, gx, t)}px, ${mix(y, gy, t)}px) rotate(${side * deg * (1 - t)}deg) scale(${mix(near, scale, t)})`;
      });
    };

    const target = () => -el.getBoundingClientRect().top / size.h - hold;
    const tick = () => {
      const to = target();
      shown = shown === null ? to : mix(shown, to, 0.14);
      if (Math.abs(to - shown) < 0.0004) shown = to;
      draw(shown);
      frame = shown === to ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { if (!still.matches) frame ||= requestAnimationFrame(tick); };

    const setup = () => {
      if (!heading.current) return; // the page is being left
      if (still.matches) { // the stylesheet lays the cards out as a plain grid
        cancelAnimationFrame(frame); frame = 0;
        el.style.height = heading.current.style.transform = wash.current.style.opacity = '';
        items.current.forEach((c) => { c.style.transform = ''; });
      } else { measure(); shown = target(); draw(shown); }
      el.dataset.ready = '';
    };
    goTo.current = (i) => {
      if (still.matches) return;
      window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top + (hold + ENTER + PER_CARD * i) * size.h, behavior: 'smooth' });
    };

    setup();
    const resize = new ResizeObserver(setup);
    resize.observe(st);
    window.addEventListener('scroll', wake, { passive: true });
    still.addEventListener('change', setup);
    return () => {
      cancelAnimationFrame(frame); resize.disconnect();
      window.removeEventListener('scroll', wake); still.removeEventListener('change', setup);
    };
  }, [cards, plain, hold]);

  return (
    <section ref={section} className={`${s.section} ${plain ? s.plain : ''}`} aria-labelledby={`${uid}t`}
      style={{ '--slim': 1 + hold + length(cards.length, false), '--wide': 1 + hold + length(cards.length, true) }}>
      <div ref={stage} className={s.stage}>
        <div ref={wash} className={s.wash} />
        <h2 ref={heading} id={`${uid}t`} className={s.title}>{title}</h2>
        <ul className={s.list}>
          {cards.map((c, i) => (
            <li key={c.id} ref={(node) => { items.current[i] = node; }} className={s.slot} style={{ zIndex: cards.length - i }}>
              <CardFace card={c} as="button" type="button" onClick={() => goTo.current(i)}
                onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) goTo.current(i); }} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
