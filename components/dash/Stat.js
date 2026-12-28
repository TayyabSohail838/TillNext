import { Icon } from './Icon.js';
import s from './dash.module.css';
// A row of the figures that matter most. colour follows the meanings at the top of dash.module.css.
export const Stats = ({ children }) => <dl className={s.stats}>{children}</dl>;
export function Stat({ of, colour, label, value, children }) {
  return <div className={s.stat} style={{ '--c': `var(--${colour})` }}><dt><i aria-hidden><Icon of={of} className={s.icon} /></i>{label}</dt><dd className={s.value}>{value}</dd><dd className={s.note}>{children}</dd></div>;
}
// Up or down against last month, in words, so the arrow is never the only sign.
export const Change = ({ now, before }) => (now === before ? 'Same as this time last month' : <><b data-up={now > before || undefined} aria-hidden>{now > before ? '↑' : '↓'}</b> {Math.abs(now - before)} {now > before ? 'more' : 'fewer'} than this time last month</>);
