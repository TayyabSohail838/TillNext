'use client';
import { useEffect, useRef, useState } from 'react';
import StampCard from '@/components/StampCard.js';
import { text } from '@/lib/text.js';
import { copy } from './copy.js';

const NEEDED = 5;
export default function HeroPhone({ lang, qr }) {
  const c = copy[lang], t = text[lang], [n, setN] = useState(0), [from, setFrom] = useState(Infinity), [ready, setReady] = useState(false), full = n >= NEEDED, box = useRef(null);
  // The first three stamps land one after another, then it is the visitor's turn.
  useEffect(() => {
    if (ready) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(3); setReady(true); return; }
    const timer = setTimeout(() => { if (n < 3) { setFrom(n); setN(n + 1); } else setReady(true); }, n ? 190 : 600);
    return () => clearTimeout(timer);
  }, [n, ready]);
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lean = (e) => {
      if (scrollY > innerHeight) return; // out of sight
      const x = (e.clientX / innerWidth) * 2 - 1, y = (e.clientY / innerHeight) * 2 - 1;
      box.current.style.transform = `perspective(1100px) rotateY(${x * 9}deg) rotateX(${y * -6}deg)`;
    };
    window.addEventListener('pointermove', lean, { passive: true });
    return () => window.removeEventListener('pointermove', lean);
  }, []);
  const press = () => { setReady(true); if (full) { setN(0); setFrom(Infinity); } else { setFrom(n); setN(n + 1); } };
  return (
    <div ref={box} className="lean mx-auto w-full max-w-[21.5rem] rounded-t-[2.6rem] bg-ink px-2.5 pt-2.5 shadow-[0_30px_80px_-20px_rgb(0_0_0/.6)]">
      <div className="h-[33rem] overflow-hidden rounded-t-[2.1rem] bg-paper px-4 pt-5 text-ink">
        <p className="mb-3 text-center text-sm text-mute">{c.example}</p>
        <div className="relative transition-transform duration-150 active:scale-[.98]">
          <StampCard shop={{ name: c.shop, card_colour: '#8f1d3f', stamp_colour: '#f5b21a' }} count={n} needed={NEEDED} name={c.customer} reward={c.reward} rewardLabel={t.reward} lang={lang} freshFrom={from} />
          <button type="button" onClick={press} aria-label={c.tapLabel} className="absolute inset-0 rounded-[1.4rem]" />
        </div>
        <p className="mt-4 text-center font-display text-xl font-bold lang-ur" aria-live={ready ? 'polite' : 'off'}>{full ? t.full : t.left(NEEDED - n)}</p>
        <p className="mt-1 text-center text-sm text-mute">{full ? c.again : c.tap}</p>
        <div className="panel mt-4"><div className="mx-auto w-40" aria-hidden dangerouslySetInnerHTML={{ __html: qr }} /></div>
      </div>
    </div>
  );
}
