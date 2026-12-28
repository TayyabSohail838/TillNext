'use client';
import { useId } from 'react';
import s from './CardWheel.module.css';

const shine = (e) => {
  if (e.pointerType !== 'mouse') return;
  const c = e.currentTarget, r = c.getBoundingClientRect();
  c.style.setProperty('--x', `${((e.clientX - r.left) / r.width) * 100}%`);
  c.style.setProperty('--y', `${((e.clientY - r.top) / r.height) * 100}%`);
};

// One feature card. The wheel makes it a button; the home page wall a plain box.
export default function CardFace({ card: c, as: As = 'div', className = '', ...rest }) {
  const id = useId();
  return (
    <As className={`${s.card} ${c.light ? s.light : ''} ${className}`} style={{ '--from': c.from, '--to': c.to }} onPointerMove={shine} {...rest}>
      <svg className={`${s.icon} ${c.turns ? s.turns : ''}`} viewBox="0 0 100 100" fill="none" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="85" y1="10" x2="20" y2="95">
          <stop stopColor="#fff" stopOpacity=".75" /><stop offset="1" stopColor="#fff" stopOpacity=".1" />
        </linearGradient>
        <g stroke={`url(#${id})`}>{c.icon}</g>
      </svg>
      <span className={s.texture} /><span className={s.foil} /><span className={s.frame} />
      <span className={s.name}>{c.title.map((line) => <span key={line}>{line} </span>)}</span>
      <span className={s.note}>{c.note}</span>
    </As>
  );
}
