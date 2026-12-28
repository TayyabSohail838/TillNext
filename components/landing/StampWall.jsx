'use client';
import { useRef, useState } from 'react';
import { copy } from './copy.js';
import useScrub, { part } from './useScrub.js';
import s from './StampWall.module.css';

const ALL = 36, NOT_BACK = new Set([2, 5, 9, 12, 14, 18, 20, 23, 26, 28, 31, 33, 35]);
const BACK = Array.from({ length: ALL }, (_, i) => i).filter((i) => !NOT_BACK.has(i));
// The same scatter every time, on the server and in the browser.
const noise = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
const TILT = [-11, 7, -4, 13, -8, 4, 10, -13, 6, -6];

export default function StampWall({ lang }) {
  const c = copy[lang], section = useRef(null), items = useRef([]), [back, setBack] = useState(BACK.length);
  useScrub(section, (p) => {
    items.current.forEach((el, i) => {
      if (!el) return; // the page is being left
      const t = part(p, (i % 12) * 0.011, 0.36 + (i % 12) * 0.011), away = 1 - t;
      el.style.transform = `translate(${noise(i, 1) * 55 * away}vw, ${noise(i, 2) * 60 * away}vh) rotate(${TILT[i % 10] + noise(i, 3) * 200 * away}deg) scale(${1 + away * (0.6 + noise(i, 4) * 0.5)})`;
    });
    setBack(Math.round(BACK.length * Math.min(1, Math.max(0, (p - 0.5) / 0.4))));
  });
  return (
    <div ref={section} className={s.section}>
      <div className={s.stage}>
        <h2 className="max-w-3xl text-[clamp(1.7rem,4.2vw,3.2rem)]">{c.ownerTitle}</h2>
        <div className={s.panel}>
          <p className="text-sm text-mute">{c.example}</p>
          <p className="sr-only">{c.dash(BACK.length)}</p>
          <p aria-hidden className="mt-1 font-display text-[clamp(1.6rem,4.4vw,3.4rem)] font-bold leading-[1.08] text-till tabular-nums lang-ur">{c.dash(back)}</p>
          <div aria-hidden className={s.wall}>{Array.from({ length: ALL }, (_, i) => {
            const order = BACK.indexOf(i), on = order >= 0 && order < back;
            return <span key={i} ref={(el) => { items.current[i] = el; }} className={s.stamp} data-on={on || undefined}><span>{c.initials[i % c.initials.length]}</span></span>;
          })}</div>
        </div>
      </div>
    </div>
  );
}
