import { useId } from 'react';
import s from './home.module.css';

// The small coloured shapes that sit inside headlines, and the icons in them.
const SHAPE = {
  square: 'M14 0h72a14 14 0 0 1 14 14v72a14 14 0 0 1-14 14H14A14 14 0 0 1 0 86V14A14 14 0 0 1 14 0z',
  bean: 'M28 0c9 0 17 4 22 10C55 4 63 0 72 0a28 28 0 0 1 28 28v44a28 28 0 0 1-28 28c-9 0-17-4-22-10-5 6-13 10-22 10A28 28 0 0 1 0 72V28A28 28 0 0 1 28 0z',
  ticket: 'M0 0h100v22c-7 5-10 16-10 28s3 23 10 28v22H0V78c7-5 10-16 10-28S7 27 0 22z',
  arch: 'M50 0a50 50 0 0 1 50 50v50H0V50A50 50 0 0 1 50 0z',
};
const ICON = {
  T: <path d="M30 32h40M50 32v38" strokeWidth="11" strokeLinecap="butt" />,
  cup: <path d="M30 40h34v16a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14zM64 44h4a7 7 0 0 1 0 14h-4M40 24v7M52 24v7" />,
  scissors: <><circle cx="35" cy="37" r="7" /><circle cx="35" cy="63" r="7" /><path d="M41 41l30 21M41 59l30-21" /></>,
  coffee: <path d="M31 39h38l-4-9H35zM35 39l4 34h22l4-34M37 50h26M38 61h24" />,
  gift: <path d="M28 40h44v11H28zM32 51v20h36V51M50 40v31M50 40c-16 0-16-14-8-14 6 0 8 8 8 14zM50 40c16 0 16-14 8-14-6 0-8 8-8 14z" />,
  clock: <><circle cx="50" cy="50" r="21" /><path d="M50 38v13l8 5" /></>,
  colours: <path d="M50 27c9 12 16 19 16 28a16 16 0 0 1-32 0c0-9 7-16 16-28zM42 56a8 8 0 0 0 8 8" />,
  shop: <path d="M29 44l4-13h34l4 13M29 44c0 8 10 8 10.500 0 0 8 10.500 8 10.500 0 0 8 10.500 8 10.500 0 0 8 10.500 8 10.500 0M33 52v18h34V52" />,
};
export const Shape = ({ of = 'square', icon, colour, fill = `var(--${colour})` }) => (
  <svg className={s.shape} viewBox="0 0 100 100" aria-hidden><path d={SHAPE[of]} style={{ fill }} /><g fill="none" stroke="#161111" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">{ICON[icon]}</g></svg>
);

export const Plus = () => <svg viewBox="0 0 16 16" className={s.plus} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M8 3v10M3 8h10" /></svg>;
export const Down = () => <svg viewBox="0 0 16 16" className={s.down} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 5.500l5 5 5-5" /></svg>;
export const Tick = () => <svg viewBox="0 0 16 16" className={s.tick} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M2.500 8.500l3.500 3.500 7.500-8" /></svg>;

// The two cards. One is mostly the initial, the other is mostly stamps.
export function CardInitial({ colour = '#1f1d1d' }) {
  const sheen = `sheen${useId().replace(/\W/g, '')}`; // each card its own: a gradient inside a hidden card does not draw
  return (
    <div dir="ltr" className={s.card} style={{ background: colour }} aria-hidden>
      <span className={s.edge} lang="en">TillNext</span><span className={s.edgeEnd} lang="en">3 / 5</span>
      <i className={s.dots}>{Array.from({ length: 5 }, (_, i) => <b key={i} data-on={i < 3 || undefined} />)}</i>
      <svg viewBox="0 0 200 180" className={s.initial}><defs><linearGradient id={sheen} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset=".55" stopColor="#fff" stopOpacity=".42" /><stop offset="1" stopColor="#fff" stopOpacity=".8" /></linearGradient></defs>
        <path d="M0 0h142v44H0z" fill={`url(#${sheen})`} /><path d="M49 44h44v136H49z" fill="#000" fillOpacity=".55" /><path d="M93 44v136L49 92V44z" fill={`url(#${sheen})`} /><circle cx="156" cy="153" r="27" fill={`url(#${sheen})`} /></svg>
    </div>
  );
}
export function CardStamps({ colour = 'var(--pink)', ink = '#161111' }) {
  return (
    <div dir="ltr" className={s.card} style={{ background: colour, color: ink }} aria-hidden>
      <svg viewBox="0 0 200 320" className={s.rings} preserveAspectRatio="xMidYMid slice"><g transform="rotate(-14 100 160)" fill="none" stroke="currentColor">
        {[-70, 28, 126, 224, 322].flatMap((y, r) => [-52, 46, 144, 242].map((x, c) => ((r * 4 + c) % 3 === 2
          ? <g key={`${x}${y}`}><circle cx={x} cy={y} r="41" strokeWidth="5" strokeDasharray="9 8" /></g>
          : <g key={`${x}${y}`}><circle cx={x} cy={y} r="42" fill="currentColor" stroke="none" /><path d={`M${x - 17} ${y + 1}l12 13 23-27`} stroke={colour} strokeWidth="10" /></g>)))}
      </g></svg>
      <span className={s.cardName} lang="en" style={{ background: colour }}>TillNext</span>
    </div>
  );
}
