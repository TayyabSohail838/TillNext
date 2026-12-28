'use client';
import { useEffect, useRef } from 'react';
import s from './home.module.css';

const HOLD = 3800; // how long the words stand before the wall comes through

// The opening words. They leave by themselves, or at once when the visitor scrolls, taps or types.
export default function Intro({ t, out, onLeave }) {
  const leave = useRef(onLeave);
  useEffect(() => {
    const go = () => leave.current(), events = ['wheel', 'touchmove', 'pointerdown', 'keydown'];
    if (window.scrollY > 40 || location.hash) { go(); return; }
    const timer = setTimeout(go, HOLD);
    events.forEach((e) => window.addEventListener(e, go, { passive: true, once: true }));
    return () => { clearTimeout(timer); events.forEach((e) => window.removeEventListener(e, go)); };
  }, []);
  return (
    <div className={s.intro} data-out={out || undefined} aria-hidden>
      <p className={s.words}>{t.lines.map((line, i) => <span key={line}><span style={{ animationDelay: `${0.15 + i * 0.1}s` }}>{line}</span></span>)}</p>
      <div className={s.facts}>
        <p>{t.factsLead}</p>
        {t.facts.map(([n, unit, label], i) => <div key={label} style={{ animationDelay: `${0.75 + i * 0.12}s` }}><b dir="ltr">{n}{unit && <sup>{unit}</sup>}</b><span>{label}</span></div>)}
      </div>
    </div>
  );
}
