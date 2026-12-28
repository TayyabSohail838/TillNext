import { text } from '@/lib/text.js';
import { copy } from '@/components/landing/copy.js';
import { Tick } from './Shapes.jsx';
import { home } from './copy.js';
import s from './home.module.css';

// What is on each phone. Everything is sized in em, and one em follows the
// width of the phone, so a screen looks the same at any size.
const Status = () => <div className={s.status} aria-hidden><i /><i /></div>;
export const Screen = ({ children, tone = '#fff', className = '' }) => <div className={`${s.screen} ${className}`}><div className={s.inner} style={{ background: tone }}>{children}</div></div>;
export const Phone = ({ children, tone, className = '' }) => <div className={`${s.phone} ${className}`}><Screen tone={tone}><Status />{children}</Screen></div>;

// A small stamp card, drawn in em like the rest of the screen.
const Mini = ({ c, t, count, colour }) => (
  <div className={s.mini} style={{ background: colour }}><p><b>{c.shop}</b><span>{c.customer}</span></p>
    <div dir="ltr" role="img" aria-label={`${count} / 8`}>{Array.from({ length: 8 }, (_, i) => <i key={i} data-on={i < count || undefined}>{i < count ? <Tick /> : i + 1}</i>)}</div>
    <p><span>{t.reward}: <b>{c.reward}</b></span></p></div>
);

export function CardScreen({ lang, count = 5, colour = '#161111', list }) {
  const c = copy[lang], t = text[lang], h = home[lang];
  return (
    <div lang={lang} dir={c.dir} className={s.app}>
      <Mini c={c} t={t} count={count} colour={colour} />
      <p className={s.count}>{count >= 8 ? t.full : t.left(8 - count)}</p>
      {list && <ul className={s.visits}>{h.visits.map(([what, when]) => <li key={what}><b>{what}</b><span>{when}</span><Tick /></li>)}</ul>}
    </div>
  );
}
export function BackScreen({ lang }) {
  const c = copy[lang], h = home[lang];
  return <div className={s.app}><p className={s.small}>{h.dashboard}</p><p className={s.huge}>{c.dash(23)}</p>
    <div className={s.people} aria-hidden>{Array.from({ length: 36 }, (_, i) => <i key={i} data-on={i < 23 || undefined} />)}</div></div>;
}
export function AwayScreen({ lang }) {
  const c = copy[lang];
  return <div className={s.app}><p className={s.huge}>{c.dashAway}</p><ul className={s.rows}>{c.away.map(([who, d, n]) => <li key={who}><b>{who}</b><span>{c.awayRow(d, n)}</span></li>)}</ul></div>;
}
export function RemindScreen({ lang }) {
  const c = copy[lang], [who, , n] = c.away[0];
  return <div className={s.app}><p className={s.name}>{who}</p><p className={s.bubble}>{text[lang].remind(who, c.shop, n, 8, c.reward)}</p></div>;
}
export function StaffScreen({ lang }) {
  const h = home[lang];
  return <div className={s.app}><p className={s.name}>{h.today}</p><ul className={s.rows}>{h.log.map(([who, by]) => <li key={who}><b>{who}</b><span>{by}</span></li>)}</ul></div>;
}
export function SheetScreen({ lang }) {
  const h = home[lang];
  return <div className={s.app}><p className={s.name}>{h.sheetName}</p><table className={s.sheetTable}><thead><tr>{h.sheetHead.map((x) => <th key={x}>{x}</th>)}</tr></thead><tbody>{h.sheet.map((r) => <tr key={r[0]}>{r.map((x) => <td key={x}>{x}</td>)}</tr>)}</tbody></table></div>;
}
export function StepsScreen({ lang, qr }) {
  const h = home[lang];
  return <div className={s.app}><div className={s.qr} aria-hidden dangerouslySetInnerHTML={{ __html: qr }} /><p className={s.stepsHead}>{h.stepsHead}</p>
    <ol className={s.steps}>{h.steps.map(([a, b], i) => <li key={a}><i data-on={i === 0 || undefined}>{i === 0 && <Tick />}</i><div><b>{a}</b><span>{b}</span></div></li>)}</ol></div>;
}
