'use client';
import { useEffect, useRef } from 'react';
import s from './home.module.css';

// The card colours that follow the pointer inside the letters. First is on top: its colour, its radius as a part of the width, how quickly it follows.
const TRAIL = [['#f6f1e4', .035, 22], ['#ffe600', .062, 11], ['#1fe26c', .09, 7], ['#2a4bff', .12, 5], ['#8f1d3f', .15, 3.6]];

// The big name at the foot of the page. Where there is no pointer to follow, the colours cross it once each time it comes into view.
export default function Wordmark() {
  const box = useRef(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = box.current, word = el.firstElementChild, dots = TRAIL.map(() => ({ x: 0, y: 0, r: 0 }));
    let frame = 0, last = 0, on = false, sweep = 0, px = 0, py = 0;
    const draw = (now) => {
      const dt = Math.min(.05, (now - last) / 1000), b = word.getBoundingClientRect();
      last = now;
      if (sweep) { // no pointer: go from left to right in a wave
        const k = (now - sweep) / 1900;
        if (k >= 1) { sweep = 0; on = false; } else { px = b.left + b.width * (k * 1.1 - .05); py = b.top + b.height * (.5 + Math.sin(k * 9) * .28); }
      }
      word.style.backgroundImage = dots.map((d, i) => {
        const [colour, size, speed] = TRAIL[i], go = 1 - Math.exp(-dt * speed), x = px - b.left, y = py - b.top;
        if (d.r < .5) { d.x = x; d.y = y; }
        d.x += (x - d.x) * go; d.y += (y - d.y) * go; d.r += ((on ? b.width * size : 0) - d.r) * (1 - Math.exp(-dt * 7));
        d.moving = on ? !!sweep || Math.abs(x - d.x) + Math.abs(y - d.y) + Math.abs(b.width * size - d.r) > .5 : d.r > .5;
        if (!on && !d.moving) d.r = 0;
        return `radial-gradient(circle at ${d.x.toFixed(1)}px ${d.y.toFixed(1)}px, ${colour} ${d.r.toFixed(1)}px, transparent ${(d.r + (d.r ? 1 : 0)).toFixed(1)}px)`;
      }).join(',');
      const busy = dots.some((d) => d.moving);
      if (!busy && !on) word.style.backgroundImage = '';
      frame = busy ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(draw); } };
    const move = (e) => { sweep = 0; on = true; px = e.clientX; py = e.clientY; wake(); };
    const leave = () => { if (sweep) return; on = false; wake(); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerdown', move);
    const ends = ['pointerleave', 'pointercancel']; ends.forEach((x) => el.addEventListener(x, leave));
    const seen = matchMedia('(hover: none)').matches && new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { sweep = performance.now(); on = true; wake(); } }, { threshold: .85 });
    if (seen) seen.observe(el);
    return () => { cancelAnimationFrame(frame); if (seen) seen.disconnect(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerdown', move); ends.forEach((x) => el.removeEventListener(x, leave)); };
  }, []);
  return <div ref={box} className={s.wordmark} aria-hidden><span lang="en" translate="no">TillNext</span></div>;
}
