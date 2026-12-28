'use client';
import { useEffect, useRef } from 'react';
import { part } from '@/components/landing/useScrub.js';
import { tiles } from './tiles.jsx';
import s from './home.module.css';

// An endless wall of cards. The whole field moves as one layer, and a card is
// only touched when it leaves one side and has to come in on the other.
const COLS = 10, ROWS = 6, FAR = 0.6; // FAR: the size the wall grows from
const SLOTS = Array.from({ length: COLS * ROWS }, (_, i) => { const c = Math.floor(i / ROWS), r = i % ROWS; return { c, r, tile: tiles[(c * 5 + r * 3) % tiles.length] }; });
const ease = (t) => 1 - (1 - t) ** 4;

export default function Wall({ lang, open, show, track, label }) {
  const stage = useRef(null), field = useRef(null), shade = useRef(null), slots = useRef([]);
  const opened = useRef(open), wakeUp = useRef(() => {});
  useEffect(() => { opened.current = open; wakeUp.current(); }, [open]);

  useEffect(() => {
    // Held here because React clears refs before the last frame is cancelled.
    const el = stage.current, wall = field.current, dark = shade.current, boxes = [...slots.current], box = track.current, still = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, last = 0, h, px, py, end, seen = null, x = 0, y = 0, vx = 0, vy = 0, grab = null, grown = 0, dim = 0;
    const turns = SLOTS.map(() => [NaN, NaN]);

    const draw = () => {
      const leave = part(seen / h, end - 0.45, end + 0.35), k = ease(grown), size = still.matches ? 1 : FAR + (1 - FAR) * k;
      const ox = x, oy = y - seen, W = COLS * px, H = ROWS * py;
      SLOTS.forEach(({ c, r }, i) => {
        const bx = (c - COLS / 2) * px, by = (r - ROWS / 2) * py + (c % 2 ? py / 2 : 0);
        const kx = -Math.round((bx + ox) / W), ky = -Math.round((by + oy) / H), t = turns[i];
        if (t[0] === kx && t[1] === ky) return;
        t[0] = kx; t[1] = ky;
        boxes[i].style.transform = `translate(${bx + kx * W}px, ${by + ky * H}px) translate(-50%, -50%)`;
      });
      wall.style.transform = `scale(${size}) translate(${ox}px, ${oy}px)`;
      dark.style.opacity = Math.max(1 - k, dim * 0.5, leave * 0.88);
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016), to = window.scrollY;
      last = now;
      seen = still.matches ? to : seen + (to - seen) * (1 - Math.exp(-dt * 8));
      if (Math.abs(to - seen) < 0.3) seen = to;
      if (opened.current && grown < 1) grown = still.matches ? 1 : Math.min(1, grown + dt / 1.5);
      if (!grab) { x += vx * dt; y += vy * dt; const f = Math.exp(-dt * 3.2); vx *= f; vy *= f; if (Math.hypot(vx, vy) < 4) vx = vy = 0; }
      // The cards dim while the wall moves and light up again when it rests.
      const want = !still.matches && (grab?.moved || Math.abs(to - seen) > 12 || Math.hypot(vx, vy) > 60) ? 1 : 0;
      dim += (want - dim) * (1 - Math.exp(-dt * (want ? 9 : 4)));
      if (Math.abs(want - dim) < 0.004) dim = want;
      draw();
      frame = grab || vx || vy || seen !== to || dim !== want || (opened.current && grown < 1) ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    wakeUp.current = wake;

    const measure = () => {
      const w = el.clientWidth, phone = w < 700;
      h = el.clientHeight;
      px = phone ? w * 0.58 : Math.max(w * 0.2, h * 0.22, 230); py = px * (phone ? 1.5 : 1.62);
      wall.style.setProperty('--w', `${px * (phone ? 0.69 : 0.715)}px`);
      end = box.offsetHeight / h - 1;
      seen ??= window.scrollY;
      turns.forEach((t) => { t[0] = NaN; });
      draw(); el.dataset.ready = ''; wake();
    };

    const down = (e) => {
      if (e.button) return;
      grab = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, moved: false }; vx = vy = 0;
      el.setPointerCapture(e.pointerId); el.dataset.grab = ''; wake();
    };
    const move = (e) => {
      if (grab?.id !== e.pointerId) return;
      const dx = e.clientX - grab.x, dy = e.pointerType === 'mouse' ? e.clientY - grab.y : 0; // on touch, up and down scrolls the page
      const dt = Math.max(1, e.timeStamp - grab.t) / 1000;
      if (dx || dy) grab.moved = true;
      x += dx; y += dy; vx = vx * 0.6 + (dx / dt) * 0.4; vy = vy * 0.6 + (dy / dt) * 0.4;
      grab.x = e.clientX; grab.y = e.clientY; grab.t = e.timeStamp;
    };
    const up = (e) => {
      if (grab?.id !== e.pointerId) return;
      if (e.type === 'pointercancel' || e.timeStamp - grab.t > 80 || still.matches) vx = vy = 0;
      grab = null; delete el.dataset.grab;
    };

    measure();
    const size = new ResizeObserver(measure); size.observe(el); size.observe(box);
    window.addEventListener('scroll', wake, { passive: true });
    still.addEventListener('change', measure);
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    return () => {
      cancelAnimationFrame(frame); size.disconnect();
      window.removeEventListener('scroll', wake); still.removeEventListener('change', measure);
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
    };
  }, [track]);

  return (
    <div ref={stage} className={s.stage} role="img" aria-label={label}>
      <div ref={field} className={s.field} dir="ltr">
        {SLOTS.map(({ tile }, i) => (
          <div key={i} ref={(n) => { slots.current[i] = n; }} className={s.slot} data-off={(show !== 'all' && tile.group !== show) || undefined}>
            <div className={s.tile}>{tile.art}</div>
            <div className={s.cap} dir={lang === 'ur' && tile.id !== 'mark' ? 'rtl' : 'ltr'} lang={tile.id === 'mark' ? 'en' : lang}><b>{tile[lang]}</b></div>
          </div>))}
      </div>
      <div ref={shade} className={s.shade} />
    </div>
  );
}
