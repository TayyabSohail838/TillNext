'use client';
import { useState } from 'react';
import s from '@/components/dash/dash.module.css';
const label = (w) => new Date(w + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const AGAIN = { background: 'var(--again)' }, FIRST = { background: 'var(--first)' };
export default function WeeklyVisits({ weeks, title = 'Visits each week' }) {
  const [on, setOn] = useState(null), top = Math.max(4, ...weeks.map((w) => w.first + w.again)), step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find((x) => top / x <= 4) ?? Math.ceil(top / 4), max = Math.ceil(top / step) * step;
  const says = (w) => `Week of ${label(w.week)}: ${w.again} returning, ${w.first} first ${w.first === 1 ? 'visit' : 'visits'}`;
  return (
    <section className={s.panel}>
      <div className={s.chartTop}><h2 className={s.h2}>{title}</h2><ul className={s.key}><li><i style={AGAIN} />Returning customers</li><li><i style={FIRST} />First visits</li></ul></div>
      <p className={`${s.soft} ${s.small} mt-2 min-h-6`} aria-live="polite">{on === null ? 'Point at or tap a week for its numbers.' : says(weeks[on])}</p>
      <div className={s.plot} onPointerLeave={() => setOn(null)}>
        {Array.from({ length: max / step + 1 }, (_, i) => <div key={i} className={s.grid} style={{ bottom: `${(i * step / max) * 100}%` }}><span>{i * step}</span></div>)}
        <div className={s.bars}>{weeks.map((x, i) => (
          <button key={x.week} type="button" data-on={on === i || undefined} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)} aria-label={says(x)}>
            {x.first > 0 && <span style={{ ...FIRST, height: `${(x.first / max) * 100}%` }} />}
            {x.again > 0 && <span style={{ ...AGAIN, height: `${(x.again / max) * 100}%` }} />}
          </button>))}</div>
      </div>
      <div className={s.weeks} aria-hidden>{weeks.map((x, i) => <span key={x.week}>{i % 4 === 3 ? label(x.week) : ''}</span>)}</div>
      <details className="mt-3"><summary>Show as a table</summary><table className={s.table}><thead><tr><th>Week of</th><th>Returning</th><th>First visits</th></tr></thead><tbody>{weeks.map((x) => <tr key={x.week}><td>{label(x.week)}</td><td>{x.again}</td><td>{x.first}</td></tr>)}</tbody></table></details>
    </section>
  );
}
