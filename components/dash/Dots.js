import s from './dash.module.css';
// The stamps on a card as a row of dots. The number beside it says the same.
export const Dots = ({ count, needed }) => <span className={s.dots} data-full={count >= needed || undefined} aria-hidden>{Array.from({ length: needed }, (_, i) => <i key={i} data-on={i < count || undefined} />)}</span>;
