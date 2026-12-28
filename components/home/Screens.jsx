import { text } from '@/lib/text.js';
import { copy } from '@/components/landing/copy.js';
import { Tick } from './Shapes.jsx';
import { home } from './copy.js';
import s from './home.module.css';

// What is on each phone. Everything is sized in em, and one em follows the
// width of the phone, so a screen looks the same at any size.
export const Status = () => (
  <div className={s.status} aria-hidden><b>9:41</b><i />
    <svg viewBox="0 0 66 12" fill="currentColor"><path d="M0 8.500a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1V11a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1zM4.700 6a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1zM9.400 3.500a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1V11a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1zM14.100 1a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1z" /><path d="M23 4.200a10.500 10.500 0 0 1 14 0M25.500 7a6.700 6.700 0 0 1 9 0" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M30 12l-2.500-2.700a3.700 3.700 0 0 1 5 0z" /><rect x="42.500" y=".5" width="20" height="11" rx="3.200" fill="none" stroke="currentColor" opacity=".4" /><rect x="44" y="2" width="17" height="8" rx="1.900" /><path d="M64 4c1.600.6 1.600 3.400 0 4z" opacity=".5" /></svg></div>
);
export const Screen = ({ children, tone = '#fff', className = '' }) => <div className={`${s.screen} ${className}`}><div className={s.inner} style={{ background: tone }}>{children}</div></div>;
export const HomeLine = () => <i className={s.homeLine} aria-hidden />;
export const Phone = ({ children, tone, className = '' }) => <div className={`${s.phone} ${className}`}><Screen tone={tone}><Status />{children}<HomeLine /></Screen></div>;

// A card of five stamps, all of them given. The scroll lands them one by one, and the message counts down with them.
const STAMPS = 5;
export function CardScreen({ lang, colour = '#161111' }) {
  const c = copy[lang], t = text[lang], h = home[lang];
  return (
    <div lang={lang} dir={c.dir} className={s.app}>
      <div className={s.mini} style={{ background: colour }}><p><b>{c.shop}</b><span>{c.customer}</span></p>
        <div dir="ltr" role="img" aria-label={`${STAMPS} / ${STAMPS}`}>{Array.from({ length: STAMPS }, (_, i) => <i key={i} style={{ '--k': i }} data-on><Tick /></i>)}</div>
        <p><span>{t.reward}: <b>{c.reward}</b></span></p></div>
      <p className={s.count}>{Array.from({ length: STAMPS }, (_, i) => <span key={i} style={{ '--n': i }} aria-hidden>{t.left(STAMPS - i)}</span>)}<span style={{ '--n': STAMPS }}>{t.full}</span></p>
      <ul className={s.visits}>{h.visits.map(([what, when]) => <li key={what}><b>{what}</b><span>{when}</span><Tick /></li>)}</ul>
    </div>
  );
}
// The shop's side: eight customers, and the ones who came back are ticked off.
export function ReturnScreen({ lang, back }) {
  const h = home[lang], count = back.length;
  return (
    <div className={s.app}>
      <div className={s.mini} style={{ background: '#161111' }}><p><b>{copy[lang].shop}</b><span>{h.clientCount}</span></p>
        <div role="img" aria-label={h.backLine(count)}>{h.clients.map(([who], i) => <i key={who} data-on={back.includes(i) || undefined}>{back.includes(i) ? <Tick /> : who[0]}</i>)}</div>
        <p><span>{h.cameBack}: <b>{count}</b></span></p></div>
      <p className={s.count}>{h.backLine(count)}</p>
      <ul className={s.visits}>{[...back].reverse().slice(0, 4).map((i) => <li key={i}><b>{h.clients[i][0]}</b><span>{h.lastVisit(h.clients[i][1])}</span><Tick /></li>)}</ul>
    </div>
  );
}
// What the phone shows before the first panel of the tour covers it.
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
  return <div className={s.app}><p className={s.name}>{who}</p><p className={s.bubble}>{text[lang].remind(who, c.shop, n, STAMPS, c.reward)}</p></div>;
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
  return <div className={`${s.app} ${s.stepsApp}`}><div className={s.qr} aria-hidden dangerouslySetInnerHTML={{ __html: qr }} /><p className={s.stepsHead}>{h.stepsHead}</p>
    <ol className={s.steps}>{h.steps.map(([a, b], i) => <li key={a}><i data-on={i === 0 || undefined}>{i === 0 && <Tick />}</i><div><b>{a}</b><span>{b}</span></div></li>)}</ol></div>;
}
