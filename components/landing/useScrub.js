'use client';
import { useEffect, useRef } from 'react';

// Calls draw(p) with p from 0 to 1 while a tall section scrolls past its pinned
// stage. The value eases towards the scroll position, like the card wheel. With
// reduced motion the stylesheet unpins the stage and draw(1) shows the end.
export default function useScrub(ref, draw) {
  const latest = useRef(draw);
  useEffect(() => { latest.current = draw; });
  useEffect(() => {
    const el = ref.current, still = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, shown = null;
    const target = () => Math.min(1, Math.max(0, -el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - window.innerHeight)));
    const tick = () => {
      const to = target();
      shown = shown === null ? to : shown + (to - shown) * 0.16;
      if (Math.abs(to - shown) < 0.0005) shown = to;
      latest.current(shown);
      frame = shown === to ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { if (!still.matches) frame ||= requestAnimationFrame(tick); };
    const setup = () => { cancelAnimationFrame(frame); frame = 0; shown = still.matches ? 1 : target(); latest.current(shown); };
    setup();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', setup);
    still.addEventListener('change', setup);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', wake); window.removeEventListener('resize', setup); still.removeEventListener('change', setup); };
  }, [ref]);
}
export const part = (p, a, b) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
